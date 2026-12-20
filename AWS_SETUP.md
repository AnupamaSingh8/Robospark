# AWS S3 Hosting

RoboSpark deploys as a static website to Amazon S3.

## Configure AWS locally

Run this in your terminal:

```bash
aws configure
```

Use:

- Region: `ap-south-1`
- Output format: `json`
- Bucket name: `robospark-divya`

Do not place AWS access keys in this repository or in source files.

## Deploy

```bash
chmod +x scripts/deploy-s3.sh
AWS_S3_BUCKET=robospark-divya AWS_REGION=ap-south-1 ./scripts/deploy-s3.sh
```

The script creates the bucket if needed, enables static website hosting, applies public read access for the website, and uploads the project.

For HTTPS and a custom domain, add an Amazon CloudFront distribution later.
