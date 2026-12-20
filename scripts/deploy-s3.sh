#!/usr/bin/env bash

set -euo pipefail

BUCKET_NAME="${AWS_S3_BUCKET:-robospark-divya}"
REGION="${AWS_REGION:-ap-south-1}"
PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
POLICY_FILE="$(mktemp)"
trap 'rm -f "$POLICY_FILE"' EXIT

if ! command -v aws >/dev/null 2>&1; then
  echo "AWS CLI is not installed. Install it with: brew install awscli"
  exit 1
fi

aws sts get-caller-identity >/dev/null

if ! aws s3api head-bucket --bucket "$BUCKET_NAME" --region "$REGION" 2>/dev/null; then
  if [[ "$REGION" == "us-east-1" ]]; then
    aws s3api create-bucket --bucket "$BUCKET_NAME" --region "$REGION"
  else
    aws s3api create-bucket \
      --bucket "$BUCKET_NAME" \
      --region "$REGION" \
      --create-bucket-configuration LocationConstraint="$REGION"
  fi
fi

aws s3api put-public-access-block \
  --bucket "$BUCKET_NAME" \
  --region "$REGION" \
  --public-access-block-configuration \
  BlockPublicAcls=false,IgnorePublicAcls=false,BlockPublicPolicy=false,RestrictPublicBuckets=false

cat <<EOF >"$POLICY_FILE"
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "PublicReadForWebsite",
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::${BUCKET_NAME}/*"
    }
  ]
}
EOF

aws s3api put-bucket-policy \
  --bucket "$BUCKET_NAME" \
  --region "$REGION" \
  --policy "file://$POLICY_FILE"

aws s3 website "s3://${BUCKET_NAME}" \
  --index-document index.html \
  --error-document index.html \
  --region "$REGION"

aws s3 sync "$PROJECT_DIR" "s3://${BUCKET_NAME}" \
  --region "$REGION" \
  --delete \
  --exclude ".git/*" \
  --exclude ".gitignore" \
  --exclude "scripts/*" \
  --exclude "*.md"

echo "RoboSpark deployed."
echo "Website: http://${BUCKET_NAME}.s3-website.${REGION}.amazonaws.com"
