resource "aws_vpc" "this" {
    cidr_block = var.cidr_block                # VPC CIDR block
    enable_dns_support = true                  # Enable DNS support
    enable_dns_hostnames = true
    
    tags = merge(var.tags, {                   # Resource tagging
        Name = var.vpc_name
        Environment = var.environment
        CreatedBy = "Terraform"
        Owner = var.owner
    })
}

resource "aws_subnet" "public" {
  vpc_id                  = aws_vpc.this.id
  cidr_block              = var.public_subnet_cidr
  availability_zone       = var.availability_zone
  map_public_ip_on_launch = false

  tags = merge(var.tags, {
    Name        = "${var.vpc_name}-public-subnet"
    Environment = var.environment
    CreatedBy   = "Terraform"
    Owner       = var.owner
  })
}

resource "aws_subnet" "private" {
  vpc_id                  = aws_vpc.this.id
  cidr_block              = var.private_subnet_cidr
  availability_zone       = var.availability_zone
  map_public_ip_on_launch = false

  tags = merge(var.tags, {
    Name        = "${var.vpc_name}-private-subnet"
    Environment = var.environment
    CreatedBy   = "Terraform"
    Owner       = var.owner
  })
}

resource "aws_security_group" "default" {
    name        = "${var.vpc_name}-default-sg"
    description = "Default security group for ${var.vpc_name}"
    vpc_id      = aws_vpc.this.id

    ingress {
        from_port   = 22
        to_port     = 22
        protocol    = "tcp"
        cidr_blocks = ["0.0.0.0/0"]
    }

    egress {
        from_port   = 0
        to_port     = 0
        protocol    = "-1"
        cidr_blocks = ["0.0.0.0/0"]
    }

    tags = {
        Name = "${var.vpc_name}-default-sg"
    }
}

resource "aws_internet_gateway" "this" {
  vpc_id = aws_vpc.this.id

  tags = merge(var.tags, {
    Name = "${var.vpc_name}-igw"
  })
}

resource "aws_route_table" "public" {
  vpc_id = aws_vpc.this.id

  route {
    cidr_block = "0.0.0.0/0"
    gateway_id = aws_internet_gateway.this.id
  }

  tags = merge(var.tags, {
    Name = "${var.vpc_name}-public-rt"
  })
}


resource "aws_route_table_association" "public" {
  subnet_id      = aws_subnet.public.id
  route_table_id = aws_route_table.public.id
}
