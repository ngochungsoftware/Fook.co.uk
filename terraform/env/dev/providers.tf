terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
  }
}

# Configure the AWS Provider
provider "aws" {
  alias = "dev"
  region = "ap-southeast-1"
  profile = "default"  # Use the default AWS profile for development
}