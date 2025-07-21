resource "aws_instance" "with_provisioner" {
    count =  var.enable_remote_exec ? 1 : 0  # Only create if remote exec is enabled
    ami = var.ami_id                        # Amazon Machine Image ID
    instance_type = var.instance_type       # Instance size (e.g., t2.micro)
    subnet_id = var.subnet_id               # VPC subnet where instance will be launched
    vpc_security_group_ids = var.security_group_ids  # Security groups for network rules
    key_name = var.key_name                 # SSH key pair name
    iam_instance_profile = var.iam_instance_profile

    associate_public_ip_address = true      # Assigns a public IP to instance
    tags = merge(var.tags, {               # Resource tagging
        Name = var.instance_name
        Environment = var.environment
        CreatedBy = "Terraform"
        Owner = var.owner
    })

    root_block_device {
        volume_size = var.root_volume_size    # Root volume size in GB
        volume_type = var.root_volume_type    # Volume type (gp2, gp3, io1, etc.)
        delete_on_termination = true          # Delete volume when instance is terminated
        encrypted = true                      # Enable EBS encryption
    }

    monitoring = false

    metadata_options {
        http_tokens = "required"
        http_put_response_hop_limit = 2
        http_endpoint = "enabled"
    }

    provisioner "remote-exec" {
        inline = var.inline_script

        connection {
            type        = "ssh"
            user        = var.ssh_user
            private_key = file(var.ssh_private_key_path)
            host        = self.public_ip
        }
    }

    lifecycle {
        create_before_destroy = true
        ignore_changes = [
        key_name # Only ignore key_name as it rarely changes after instance creation
        ]
    }
}

resource "aws_eip" "this" {
    instance = var.enable_remote_exec ? aws_instance.with_provisioner[0].id : nonsensitive(null)  # Associate EIP with the instance if remote exec is enabled
    
    # Ensure the instance is created before the EIP is associated
    depends_on = [
        aws_instance.with_provisioner,
        aws_instance.without_provisioner
    ]
}

resource "aws_instance" "without_provisioner" {
    count =  var.enable_remote_exec ? 0 : 1  # Only create if remote exec is disabled
    ami = var.ami_id                        # Amazon Machine Image ID
    instance_type = var.instance_type       # Instance size (e.g., t2.micro)
    subnet_id = var.subnet_id               # VPC subnet where instance will be launched
    vpc_security_group_ids = var.security_group_ids  # Security groups for network rules
    key_name = var.key_name                 # SSH key pair name
    iam_instance_profile = var.iam_instance_profile

    associate_public_ip_address = false    # Assigns a public IP to instance
    tags = merge(var.tags, {               # Resource tagging
        Name = var.instance_name
        Environment = var.environment
        CreatedBy = "Terraform"
        Owner = var.owner
    })

    root_block_device {
        volume_size = var.root_volume_size    # Root volume size in GB
        volume_type = var.root_volume_type    # Volume type (gp2, gp3, io1, etc.)
        delete_on_termination = true          # Delete volume when instance is terminated
        encrypted = true                      # Enable EBS encryption
    }

    monitoring = false

    metadata_options {
        http_tokens = "required"
        http_put_response_hop_limit = 2
        http_endpoint = "enabled"
    }

    lifecycle {
        create_before_destroy = true
        ignore_changes = [
        key_name # Only ignore key_name as it rarely changes after instance creation
        ]
    }
}
