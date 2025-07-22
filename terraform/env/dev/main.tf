module "vpc" {
    source = "../../modules/vpc"

    cidr_block         = var.vpc_cidr
    vpc_name           = "${var.project}-${var.environment}-vpc"
    public_subnet_cidr = var.public_subnet_cidr
    private_subnet_cidr = var.private_subnet_cidr
    availability_zone  = var.availability_zone
    subnet_name        = "${var.project}-${var.environment}-subnet"
    environment        = var.environment
    owner             = var.owner
    
    tags = {
        Project   = var.project
        ManagedBy = "terraform"
    }
}

locals {
    ec2_instances = {
        public-1 = {
            instance_type = "t4g.small"
            subnet_id = module.vpc.public_subnet_id
            name      = "${var.project}-${var.environment}-public"
            remote_exec = true
        }
        public-2 = {
            instance_type = "t4g.nano"
            subnet_id = module.vpc.public_subnet_id
            name      = "${var.project}-${var.environment}-public-2"
            remote_exec = true
        }
        public-3 = {
            instance_type = "t4g.nano"
            subnet_id = module.vpc.public_subnet_id
            name      = "${var.project}-${var.environment}-public-3"
            remote_exec = true
        }
        private = {
            instance_type = "t4g.nano"
            subnet_id = module.vpc.private_subnet_id
            name      = "${var.project}-${var.environment}-private"
            remote_exec = false
        }
    }
}

module "ec2" {
    for_each = local.ec2_instances
    source   = "../../modules/ec2"

    ami_id             = var.ami_id
    instance_type      = each.value.instance_type
    subnet_id          = each.value.subnet_id
    instance_name      = each.value.name
    key_name           = var.key_name
    environment        = var.environment
    owner              = var.owner
    iam_instance_profile = module.iam.instance_profile_name
    security_group_ids = [each.value.remote_exec ? module.vpc.public_sg_id : module.vpc.private_sg_id]

    root_volume_size     = 20
    root_volume_type     = "gp3"
    ssh_user             = "ubuntu"
    ssh_private_key_path = var.ssh_private_key_path

    enable_remote_exec   = each.value.remote_exec

    inline_script = [
        "echo Booting EC2 ${each.key}",
        "sudo apt update -y"
    ]

    tags = {
        Project   = var.project
        ManagedBy = "terraform"
    }

    depends_on = [module.vpc]
}

module "s3_storage" {
  source = "../../modules/s3"

  bucket_name  = "my-unique-bucket-name-${var.project}-${var.environment}"
  environment  = "staging"
  tags = {
    Owner       = "DevOps Team"
    Project     = "Ecommerce"
  }
}

module "iam" {
  source                 = "../../modules/iam"
  bucket_name            = module.s3_storage.bucket_name
  role_name              = "ec2-s3-access-role"
  policy_name            = "ec2-s3-policy"
  instance_profile_name  = "ec2-s3-profile"
}