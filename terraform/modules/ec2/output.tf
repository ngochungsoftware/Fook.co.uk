output "public_ip" {
    description = "Public IP of the EC2 instance with remote exec enabled"
    value = length(aws_instance.with_provisioner) > 0 ? aws_instance.with_provisioner[0].public_ip : null
}
