#!/usr/bin/env bash

# See https://github.com/headout/deployment/wiki/Continuous-Integration-&-Deployment for details

set -e

mkdir -p .ebextensions
rm -rf .ebextensions/*

cat > .ebextensions/app.config << EOC
option_settings:
  aws:elasticbeanstalk:application:
    'Application Healthcheck URL': 'HTTP:80/api/health-check'
EOC

MEMORY_RESERVATION=1536
if [[ "$APP_ENV" = "production" ]]; then
  MEMORY_RESERVATION=4096
fi

cat > Dockerrun.aws.json << EOL
{
  "AWSEBDockerrunVersion": 2,
  "authentication": {
    "bucket": "$AWS_EB_S3_BUCKET",
    "key": "docker/.dockercfg"
  },
  "volumes": [
    {
      "name": "next-deimos-logs",
      "host": {
        "sourcePath": "/var/log/next-deimos"
      }
    }
  ],
  "containerDefinitions": [
    {
      "name": "next-deimos",
      "image": "$ECR_DOCKER_REPO_HOST/container-images/headout-next-deimos:$DOCKER_IMAGE_TAG",
      "essential": true,
      "memoryReservation": $MEMORY_RESERVATION,
      "dockerLabels": {
        "git_hash": "$(git show -s --format=%h)",
        "git_version": "${GITHUB_REF#refs/*/}",
        "app_env": "$APP_ENV"
      },
      "portMappings": [
        {"hostPort": 80, "containerPort": 3000}
      ],
      "environment": [
        {"name": "NODE_ENV", "value": "$APP_ENV"},
        {"name": "PORT", "value": "3000"}
      ],
      "mountPoints": [
        {
          "sourceVolume": "next-deimos-logs",
          "containerPath": "/next-deimos/log",
          "readOnly": false
        }
      ]
    }
  ]
}
EOL
