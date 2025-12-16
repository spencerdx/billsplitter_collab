# Deployment Guide for Split

This guide walks you through deploying the Split bill-splitting app to Railway.

## Prerequisites

- GitHub account
- Railway account (sign up at https://railway.app)
- Git installed locally

## Step 1: Push to GitHub

If you haven't already pushed your code to GitHub:

```bash
# Change to the project directory
cd split-app

# Ensure you're on the main branch
git branch -M main

# Create a new repository on GitHub (via web interface or gh CLI)
# Then add it as a remote
git remote add origin https://github.com/YOUR_USERNAME/split-app.git

# Push your code
git push -u origin main
```

## Step 2: Deploy to Railway

### Option A: Deploy via Railway Dashboard (Recommended)

1. Go to https://railway.app and sign in
2. Click **"New Project"**
3. Select **"Deploy from GitHub repo"**
4. Authorize Railway to access your GitHub repositories if prompted
5. Select your `split-app` repository
6. Railway will automatically:
   - Detect the Node.js project
   - Use the `nixpacks.toml` configuration
   - Build the project with `npm run build`
   - Start the server with `npm run preview`
7. Wait for the deployment to complete (usually 2-3 minutes)
8. Click **"Generate Domain"** under Settings → Networking to get a public URL

### Option B: Deploy via Railway CLI

1. Install Railway CLI:
```bash
npm install -g @railway/cli
```

2. Login to Railway:
```bash
railway login
```

3. Link your project (from the `split-app` directory):
```bash
railway init
```

4. Deploy:
```bash
railway up
```

5. Get your deployment URL:
```bash
railway domain
```

## Step 3: Configure Environment Variables (Optional)

If you want to use the Anthropic Persistent Storage API instead of localStorage:

1. In Railway dashboard, go to your project
2. Click on **"Variables"** tab
3. Add the following environment variables:
   - `VITE_ANTHROPIC_API_KEY`: Your Anthropic API key
   - `VITE_STORAGE_API_URL`: `https://api.anthropic.com/v1/storage`
4. Railway will automatically redeploy with the new variables

**Note:** The app works perfectly with localStorage fallback, so these variables are optional.

## Step 4: Test Your Deployment

1. Visit your Railway-generated URL (e.g., `https://your-app.railway.app`)
2. Click **"Create New Bill"**
3. Add participants and items
4. Share the bill URL with friends to test real-time collaboration
5. Test on mobile devices to verify responsive design

## Monitoring and Logs

- View deployment logs in Railway dashboard under **"Deployments"**
- Monitor app metrics under **"Metrics"**
- Check for errors in the **"Logs"** tab

## Custom Domain (Optional)

To add a custom domain:

1. In Railway dashboard, go to **Settings → Networking**
2. Click **"Custom Domain"**
3. Enter your domain name
4. Follow the DNS configuration instructions provided

## Troubleshooting

### Build Fails

- Check the build logs in Railway dashboard
- Ensure `package.json` has all required dependencies
- Verify Node.js version compatibility (should use Node 20)

### App Not Loading

- Check if the deployment completed successfully
- Review application logs for errors
- Verify the start command in `nixpacks.toml` is correct

### Real-time Sync Not Working

- Ensure multiple browser tabs/devices are accessing the same bill URL
- Check browser console for errors
- Verify localStorage is enabled in browser settings

### 404 on Bill URLs

- Ensure `public/_redirects` file exists
- Verify the SPA fallback is configured correctly
- Check that routing in `App.jsx` is working

## Performance Optimization

For production use:

1. **Enable Compression**: Railway automatically enables gzip compression
2. **CDN**: Consider using Cloudflare in front of Railway for global CDN
3. **Monitoring**: Add error tracking (e.g., Sentry) for production issues

## Updating Your Deployment

To deploy updates:

```bash
# Make your changes locally
# Commit and push to GitHub
git add .
git commit -m "Your update message"
git push origin main
```

Railway will automatically detect the push and redeploy your app.

## Cost

Railway offers:
- **Free Tier**: $5 worth of usage per month (sufficient for testing)
- **Hobby Plan**: $5/month for personal projects
- **Pro Plan**: Starting at $20/month for production apps

The Split app is very lightweight and should run comfortably within the free tier for personal use.

## Support

- Railway docs: https://docs.railway.app
- Railway Discord: https://discord.gg/railway
- GitHub Issues: Open an issue in your repository
