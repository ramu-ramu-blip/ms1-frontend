# Environment Configuration Guide

## Overview

The frontend uses a **single `.env` file** that contains both development and production API URLs. The correct URL is automatically selected based on the build mode (dev or production).

## How It Works

### 🔧 Development Mode

When you run `npm run dev`, Vite automatically sets `import.meta.env.DEV = true`.
The app will use:

- **API URL**: `http://localhost:3000`
- **API Base URL**: `http://localhost:3000/api`

### 🚀 Production Mode

When you run `npm run build` or `npm run build:prod`, Vite sets `import.meta.env.PROD = true`.
The app will use:

- **API URL**: `https://mscurechain-backend-1.onrender.com`
- **API Base URL**: `https://mscurechain-backend-1.onrender.com/api`

## Configuration File

### `.env` (Single file for both modes)

```env
# Development API URLs (used in dev mode)
VITE_DEV_API_URL=http://localhost:3000
VITE_DEV_API_BASE_URL=http://localhost:3000/api

# Production API URLs (used in production build)
VITE_PROD_API_URL=https://mscurechain-backend-1.onrender.com
VITE_PROD_API_BASE_URL=https://mscurechain-backend-1.onrender.com/api
```

## Centralized Configuration

All API URLs are managed through `src/config/env.js`:

```javascript
import { API_URL, API_BASE_URL } from "./config/env";
```

This utility automatically:

- Detects the current mode (dev/prod)
- Selects the appropriate URLs
- Logs the current environment to console

## Commands

### Development Server

```bash
npm run dev
```

Uses development URLs (localhost)

### Production Build

```bash
npm run build
# or
npm run build:prod
```

Both create a production build with production URLs

### Preview Production Build

```bash
npm run preview
```

Locally preview the production build

## Modified Files

The following files use the centralized configuration:

- ✅ `src/config/env.js` - **NEW** centralized config utility
- ✅ `src/api/authservices/authservice.js` - Main API configuration
- ✅ `src/pages/homepage/DoctorDashBoard/FrontDeskPage.jsx` - WebSocket endpoint
- ✅ `src/pages/helpdesk/DoctorMessages.jsx` - WebSocket endpoint

## Important Notes

1. **Single .env File**: Only one `.env` file is needed - it contains both dev and prod URLs
2. **Automatic Detection**: No manual switching required - mode is auto-detected
3. **Vite Prefix**: All env variables must start with `VITE_` to be accessible
4. **Console Logs**: Check browser console to see which mode is active
5. **Server Restart**: Changes to `.env` require restarting `npm run dev`

## Troubleshooting

**Issue**: App is using wrong URL

- Check browser console for environment logs
- Verify `.env` file has correct URLs
- Restart dev server after .env changes

**Issue**: Environment variables not loading

- Ensure variable names start with `VITE_`
- Check `.env` file is in project root
- Clear cache: `rm -rf node_modules/.vite`
