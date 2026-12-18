resource "aws_ecr_repository" "juice_shop" {
  name                 = var.repo_name
  image_tag_mutability = "MUTABLE"
}
