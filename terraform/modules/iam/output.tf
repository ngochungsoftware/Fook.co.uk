output "instance_profile_name" {
  value       = aws_iam_instance_profile.ec2_s3_profile.name
}

output "role_name" {
  value = aws_iam_role.ec2_s3_access.name
}

output "policy_name" {
  value = aws_iam_policy.ec2_s3_policy.name
}
