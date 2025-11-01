# SkyHop Deployment Checklist

## 📋 Pre-Deployment Steps

### 1. Download & Setup Locally
- [x] Download `skyhop-enterprise-clean.tar.gz`
- [ ] Extract: `tar -xzf skyhop-enterprise-clean.tar.gz`
- [ ] Navigate: `cd project`
- [ ] Install dependencies: `npm install`

### 2. Environment Configuration
Create `.env.local` file with:
```bash
SUPABASE_URL=your-supabase-project-url
SUPABASE_ANON_KEY=your-supabase-anon-key
JWT_SECRET=your-random-secret-minimum-32-chars
DB_PROVIDER=postgres
NODE_ENV=development
```

### 3. Database Setup
- [ ] Supabase project is already provisioned ✅
- [ ] Tables created via migration (already done) ✅
- [ ] Run seed script: `npm run seed`
- [ ] Verify data: Check Supabase dashboard

### 4. Local Testing
- [ ] Start dev server: `npm run dev`
- [ ] Test health endpoint: http://localhost:3000/api/v1/health
- [ ] Test flight search: http://localhost:3000/api/v1/flights/search?from=JFK&to=LAX&date=2025-12-01
- [ ] Run demo load generator (optional)

### 5. Git Repository
```bash
git init
git add .
git commit -m "Initial commit: SkyHop enterprise platform"
git remote add origin https://github.com/YOUR_USERNAME/skyhop.git
git branch -M main
git push -u origin main
```

## 🚀 Deployment Options

### Option A: Vercel (Recommended - Easiest)

**Pros:**
- Zero AWS configuration needed
- Automatic SSL/CDN
- Built-in CI/CD from GitHub
- Free tier available
- Perfect for Next.js apps

**Steps:**
1. Install Vercel CLI: `npm install -g vercel`
2. Login: `vercel login`
3. Deploy: `vercel --prod`
4. Add environment variables in Vercel dashboard:
   - SUPABASE_URL
   - SUPABASE_ANON_KEY
   - JWT_SECRET
   - DB_PROVIDER=postgres

**Or via GitHub integration:**
1. Push to GitHub
2. Go to https://vercel.com/new
3. Import your GitHub repository
4. Add environment variables
5. Deploy!

### Option B: AWS with Serverless Framework

**Pros:**
- Full control over AWS resources
- DynamoDB option available
- Lambda-based scalability

**Steps:**
1. Install Serverless: `npm install -g serverless`
2. Configure AWS credentials: `aws configure`
3. Update `infrastructure/serverless.yml` with your settings
4. Deploy:
   ```bash
   cd infrastructure
   serverless deploy --stage prod --region us-east-1
   ```
5. Note the API Gateway URL from output
6. Set environment variables in AWS Lambda console

### Option C: AWS with CDK

**Pros:**
- Type-safe infrastructure
- Advanced AWS features
- Better for complex setups

**Note:** CDK files were removed to avoid Next.js build conflicts. You'll need to:
1. Create separate CDK project outside Next.js
2. Reference the templates in `ENTERPRISE_FEATURES.md`
3. Deploy infrastructure separately
4. Deploy app to Lambda or Vercel

### Option D: Traditional VPS/Server

**Deploy to:** DigitalOcean, AWS EC2, Linode, etc.

**Steps:**
1. Build production bundle: `npm run build`
2. Upload to server via SSH/FTP
3. Install Node.js on server
4. Install dependencies: `npm install --production`
5. Set environment variables
6. Start with PM2:
   ```bash
   npm install -g pm2
   pm2 start npm --name "skyhop" -- start
   ```
7. Configure reverse proxy (Nginx/Apache)

## 🔐 Security Checklist

- [ ] Change JWT_SECRET to a strong random value
- [ ] Enable RLS policies in Supabase (already configured ✅)
- [ ] Set up CORS properly for your domain
- [ ] Enable HTTPS (automatic with Vercel/AWS)
- [ ] Review rate limiting settings
- [ ] Set up monitoring/alerts

## 🧪 Post-Deployment Testing

Test these endpoints after deployment:

```bash
# Replace YOUR_DOMAIN with actual domain
export API_URL="https://YOUR_DOMAIN"

# Health check
curl $API_URL/api/v1/health

# Search flights
curl "$API_URL/api/v1/flights/search?from=JFK&to=LAX&date=2025-12-01"

# Get pricing (replace with real flight IDs)
curl -X POST $API_URL/api/v1/pricing/quote \
  -H "Content-Type: application/json" \
  -d '{"flight_id":"abc-123","cabin_class":"ECONOMY","pax":2}'

# Test rate limiting (run 21+ times quickly)
for i in {1..25}; do
  curl "$API_URL/api/v1/flights/search?from=JFK&to=LAX&date=2025-12-01"
done
# Should return 429 after 20 requests
```

## 📊 Monitoring Setup

### Vercel
- Built-in analytics dashboard
- Real-time logs in Vercel dashboard
- Configure alerts for errors

### AWS
- CloudWatch Logs for Lambda
- X-Ray for distributed tracing
- Set up CloudWatch Alarms for:
  - Error rates
  - Response times
  - Lambda concurrent executions

### Supabase
- Database performance metrics in dashboard
- Query performance insights
- Connection pooling stats

## 🎯 Production Optimizations

- [ ] Enable caching headers for static assets
- [ ] Set up CDN (automatic with Vercel)
- [ ] Configure database connection pooling
- [ ] Set up backup strategy for Supabase
- [ ] Enable point-in-time recovery
- [ ] Configure log retention policies
- [ ] Set up uptime monitoring (UptimeRobot, Pingdom)

## 📝 Environment Variables Reference

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| SUPABASE_URL | Yes | - | Your Supabase project URL |
| SUPABASE_ANON_KEY | Yes | - | Supabase anonymous key |
| JWT_SECRET | Yes | - | Secret for JWT signing (min 32 chars) |
| DB_PROVIDER | No | postgres | Database backend (postgres/dynamodb) |
| NODE_ENV | No | production | Environment mode |

## 🆘 Troubleshooting

### Build Fails
- Run `npm run build` locally first
- Check all environment variables are set
- Verify Node.js version (18.x required)

### Database Connection Errors
- Verify SUPABASE_URL is correct
- Check SUPABASE_ANON_KEY is valid
- Ensure RLS policies allow access
- Check Supabase project status

### Rate Limiting Issues
- Adjust limits in `lib/rate-limit.ts`
- Consider Redis for production rate limiting
- Review IP detection for load balancers

### API Errors
- Check CloudWatch/Vercel logs
- Verify JWT_SECRET matches
- Test endpoints locally first
- Check CORS configuration

## 📚 Additional Resources

- [Next.js Deployment Docs](https://nextjs.org/docs/deployment)
- [Vercel Documentation](https://vercel.com/docs)
- [AWS Serverless Framework](https://www.serverless.com/framework/docs)
- [Supabase Documentation](https://supabase.com/docs)
- [Enterprise Features Guide](./ENTERPRISE_FEATURES.md)

## ✅ Final Checklist

Before going live:
- [ ] All tests passing locally
- [ ] Environment variables configured
- [ ] Database seeded with initial data
- [ ] SSL certificate active
- [ ] Monitoring set up
- [ ] Backup strategy in place
- [ ] Documentation reviewed
- [ ] Team has access to deployment
- [ ] Rollback plan documented

---

**Ready to deploy!** 🚀

For questions or issues, refer to:
- Main README: `README.md`
- Enterprise Features: `ENTERPRISE_FEATURES.md`
- Infrastructure Guide: `infrastructure/README.md`
