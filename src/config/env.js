// Environment configuration utility
// Automatically selects the correct API URL based on the build mode

const isDev = import.meta.env.DEV;
const isProd = import.meta.env.PROD;

// Select API URLs based on environment
export const API_URL = isProd 
  ? import.meta.env.VITE_PROD_API_URL 
  : import.meta.env.VITE_DEV_API_URL;

export const API_BASE_URL = isProd 
  ? import.meta.env.VITE_PROD_API_BASE_URL 
  : import.meta.env.VITE_DEV_API_BASE_URL;

// Export mode flags for convenience
export const IS_DEV = isDev;
export const IS_PROD = isProd;

// Log current environment (useful for debugging)
if (isDev) {
  console.log('🔧 Running in DEVELOPMENT mode');
  console.log('API URL:', API_URL);
} else {
  console.log('🚀 Running in PRODUCTION mode');
  console.log('API URL:', API_URL);
}
