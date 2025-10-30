# Common Issues and Solutions

## Issue 1: "aws: command not found"
**Solution:** AWS CLI not installed properly
- Windows: Download and reinstall from https://awscli.amazonaws.com/AWSCLIV2.msi
- Restart Command Prompt after installation

## Issue 2: "Unable to locate credentials"
**Solution:** AWS CLI not configured
```bash
aws configure
# Enter your Access Key ID and Secret Access Key
```

## Issue 3: "Access Denied" during deployment
**Solution:** IAM user needs permissions
- Go to AWS Console → IAM → Users → Your User
- Attach policy: AdministratorAccess

## Issue 4: "Stack already exists"
**Solution:** Delete existing stack first
```bash
aws cloudformation delete-stack --stack-name event-management-system --region us-east-1
# Wait 5 minutes, then redeploy
```

## Issue 5: Lambda function not updating
**Solution:** Check zip file creation
```bash
# Windows PowerShell
Compress-Archive -Path * -DestinationPath ../lambda.zip -Force

# Mac/Linux
zip -r ../lambda.zip .
```

## Issue 6: Frontend shows API errors
**Solution:** Check API URL in config.js
- Must match exactly: `https://xxxxxxxxxx.execute-api.us-east-1.amazonaws.com/prod`
- No trailing slash

## Issue 7: S3 website not accessible
**Solution:** Enable public access
```bash
aws s3api put-bucket-policy --bucket YOUR_BUCKET_NAME --policy '{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Principal": "*",
    "Action": "s3:GetObject",
    "Resource": "arn:aws:s3:::YOUR_BUCKET_NAME/*"
  }]
}'
```

## Issue 8: CORS errors in browser
**Solution:** Already handled in Lambda function
- Check browser console for exact error
- Ensure API Gateway has CORS enabled

## Getting Help
1. Check AWS CloudFormation console for stack status
2. Check Lambda function logs in CloudWatch
3. Check browser developer tools for frontend errors