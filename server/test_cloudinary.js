require('dotenv').config();
const cloudinary = require('cloudinary').v2;

// Test Cloudinary configuration
console.log('Testing Cloudinary configuration...');

try {
  // Configure Cloudinary with environment variables
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
  });

  console.log('Cloudinary configured with:');
  console.log('- Cloud Name:', process.env.CLOUDINARY_CLOUD_NAME);
  console.log('- API Key:', process.env.CLOUDINARY_API_KEY ? 'SET' : 'NOT SET');
  console.log('- API Secret:', process.env.CLOUDINARY_API_SECRET ? 'SET' : 'NOT SET');

  // Test upload with a simple text file (simulated)
  console.log('\nTesting Cloudinary connection...');
  
  // Test by checking account info
  cloudinary.api.ping((error, result) => {
    if (error) {
      console.error('❌ Cloudinary connection failed:', error.message);
    } else {
      console.log('✅ Cloudinary connection successful!');
      console.log('Account info:', result);
    }
  });

} catch (error) {
  console.error('❌ Cloudinary configuration error:', error.message);
}
