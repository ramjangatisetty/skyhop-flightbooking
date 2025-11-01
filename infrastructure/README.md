# SkyHop Infrastructure as Code

This directory contains Infrastructure as Code (IaC) templates for deploying SkyHop to AWS.

## Available Options

### 1. Serverless Framework (serverless.yml)

**Best for:** Quick deployments, serverless-first approach, simpler configuration

#### Prerequisites
```bash
npm install -g serverless
npm install --save-dev serverless-offline serverless-webpack
```

#### Deployment
```bash
cd infrastructure
serverless deploy --stage prod --region us-east-1
```

#### Local Development
```bash
serverless offline start
```

#### Key Features
- API Gateway + Lambda functions
- DynamoDB tables with GSIs
- Automatic IAM role creation
- Built-in offline development mode
- Environment variable management

### 2. AWS CDK TypeScript (cdk/)

**Best for:** Enterprise deployments, complex infrastructure, type-safe configuration

#### Prerequisites
```bash
npm install -g aws-cdk
cd infrastructure/cdk
npm install
```

#### Deployment
```bash
cdk bootstrap  # First time only
cdk deploy
```

#### Key Features
- Type-safe infrastructure definitions
- Full AWS service integration
- CloudFormation output management
- Better IDE support and refactoring
- Programmatic infrastructure composition

## Architecture

Both IaC options deploy the following resources:

### Compute
- **Lambda Functions**: One per API endpoint
  - Flight Search (with caching)
  - Pricing Quote (with rate limiting)
  - Booking Management
  - Admin Operations
  - Auth endpoints

### Database
- **DynamoDB Tables**:
  - `flights` - Flight inventory with RouteIndex GSI
  - `bookings` - Booking records with UserIndex and PNRIndex GSIs
  - `users` - User accounts with EmailIndex GSI

### API
- **API Gateway**: RESTful API with:
  - JWT authorizers for protected routes
  - CORS configuration
  - Rate limiting (100 req/sec, burst 200)
  - CloudWatch logging

### Security
- **IAM Roles**: Least-privilege access for Lambda functions
- **JWT Auth**: Token-based authentication
- **Rate Limiting**: Per-IP request throttling

## Environment Variables

Required for both deployment options:

```bash
# Database Provider
export DB_PROVIDER=dynamodb  # or postgres for Supabase

# Supabase (if using postgres)
export SUPABASE_URL=your-project-url
export SUPABASE_ANON_KEY=your-anon-key

# Security
export JWT_SECRET=your-secret-key-change-in-production

# AWS (CDK only)
export CDK_DEFAULT_ACCOUNT=123456789012
export CDK_DEFAULT_REGION=us-east-1
```

## Switching Database Providers

The application supports swappable database backends via the `DB_PROVIDER` environment variable:

### Option 1: Postgres (Supabase)
```yaml
environment:
  DB_PROVIDER: postgres
  SUPABASE_URL: ${env:SUPABASE_URL}
  SUPABASE_ANON_KEY: ${env:SUPABASE_ANON_KEY}
```

### Option 2: DynamoDB
```yaml
environment:
  DB_PROVIDER: dynamodb
  DYNAMODB_FLIGHTS_TABLE: ${self:service}-${self:provider.stage}-flights
```

## Cost Estimates

### Serverless Framework
- **API Gateway**: $3.50 per million requests
- **Lambda**: $0.20 per million requests + duration
- **DynamoDB**: Pay per request (serverless)
- **Estimated**: ~$5-50/month for small to medium traffic

### CDK (Same underlying resources)
- Same AWS services, same pricing
- CDK is just the deployment tool

## Monitoring

Both setups include:
- CloudWatch Logs for all Lambda functions
- API Gateway access logs
- X-Ray tracing (optional, uncomment in templates)
- CloudWatch Metrics for API requests

## Cleanup

### Serverless Framework
```bash
serverless remove --stage prod --region us-east-1
```

### CDK
```bash
cdk destroy
```

**Note:** DynamoDB tables have `RETAIN` removal policy in production. Delete manually if needed.

## Best Practices

1. **Never commit secrets** - Use AWS Secrets Manager or Parameter Store
2. **Enable point-in-time recovery** for DynamoDB (included in CDK)
3. **Set up CloudWatch alarms** for error rates and latencies
4. **Use separate AWS accounts** for dev/staging/prod
5. **Enable AWS WAF** for API Gateway in production
6. **Implement backup strategies** for critical data

## Support

For deployment issues:
- Serverless Framework: https://www.serverless.com/framework/docs
- AWS CDK: https://docs.aws.amazon.com/cdk/

For application issues, refer to the main README.md
