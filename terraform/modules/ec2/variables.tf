variable "ami_id" {
  description = "The ID of the AMI to use for the instance"
  type        = string
}

variable "instance_type" {
  description = "The type of instance to start (e.g., t2.micro)"
  type        = string
}

variable "subnet_id" {
  description = "The VPC Subnet ID where the instance will be launched"
  type        = string
}

variable "security_group_ids" {
  description = "List of security group IDs to associate with the instance"
  type        = list(string)
}

variable "key_name" {
  description = "Name of the SSH key pair"
  type        = string
}

variable "instance_name" {
  description = "Name tag for the EC2 instance"
  type        = string
}

variable "environment" {
  description = "Environment name (e.g., prod, dev, staging)"
  type        = string
}

variable "owner" {
  description = "Owner tag for the EC2 instance"
  type        = string
}

variable "tags" {
  description = "Additional tags for the instance"
  type        = map(string)
  default     = {}
}

variable "root_volume_size" {
  description = "Size of the root volume in GB"
  type        = number
  default     = 20
}

variable "root_volume_type" {
  description = "Type of the root volume (gp2, gp3, io1, etc.)"
  type        = string
  default     = "gp3"
}

variable "inline_script" {
  description = "List of commands to run after instance creation"
  type        = list(string)
  default     = []
}

variable "ssh_user" {
  description = "SSH user for remote-exec connection"
  type        = string
  default     = "ubuntu"
}

variable "ssh_private_key_path" {
  description = "Path to the private SSH key for remote-exec connection"
  type        = string
}

variable "enable_remote_exec" {
  description = "Enable remote execution of commands on the instance"
  type    = bool
  default = false
}

variable "iam_instance_profile" {
  description = "Tên IAM instance profile gắn cho EC2 (nếu có)"
  type        = string
  default     = null
}