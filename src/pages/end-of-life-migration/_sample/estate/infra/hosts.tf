# DEMO - fictional company, synthetic data (Quarrytide Logistics)
# Dispatch API hosts (one AL2 host group) and the ECS worker capacity.

data "aws_ami" "dispatch" {
  most_recent = true
  owners      = ["amazon"]
  filter {
    name   = "name"
    values = ["amzn2-ami-kernel-5.10-hvm-*-x86_64-gp2"]
  }
}

resource "aws_launch_template" "dispatch" {
  name_prefix   = "qt-${var.stage}-dispatch-"
  image_id      = data.aws_ami.dispatch.id
  instance_type = "t3.medium"
  user_data     = filebase64("${path.module}/../hosts/user-data.sh")
}

resource "aws_autoscaling_group" "dispatch" {
  name                = "qt-${var.stage}-dispatch-asg"
  min_size            = 2
  max_size            = 4
  vpc_zone_identifier = var.private_subnets
  launch_template {
    id      = aws_launch_template.dispatch.id
    version = "$Latest"
  }
}

data "aws_ssm_parameter" "ecs_ami" {
  name = "/aws/service/ecs/optimized-ami/amazon-linux-2/recommended/image_id"
}
