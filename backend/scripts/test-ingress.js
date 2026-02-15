/**
 * Test script for ingress creation endpoint
 * 
 * Usage:
 *   node scripts/test-ingress.js
 * 
 * Environment variables required:
 *   - NEXT_PUBLIC_API_URL or API_URL (default: http://localhost:3001)
 *   - TEST_USER_TOKEN (JWT token for authenticated user) - optional, will try to get one
 *   - TEST_EMAIL (email for test user) - optional
 *   - TEST_PASSWORD (password for test user) - optional
 */

const axios = require('axios');
require('dotenv').config();

const API_URL = process.env.NEXT_PUBLIC_API_URL || process.env.API_URL || 'http://localhost:3001';
let TEST_USER_TOKEN = process.env.TEST_USER_TOKEN;

// Try to get token automatically if not provided
async function getTestToken() {
  if (TEST_USER_TOKEN) {
    return TEST_USER_TOKEN;
  }

  const testEmail = process.env.TEST_EMAIL || `test_${Date.now()}@example.com`;
  const testPassword = process.env.TEST_PASSWORD || 'Test123!@#';

  try {
    console.log('🔑 No token provided, attempting to get one...');
    
    // Try login first
    try {
      const loginRes = await axios.post(`${API_URL}/api/users/login`, {
        email: testEmail,
        password: testPassword,
      });
      
      if (loginRes.data?.data?.token) {
        console.log('✅ Got token from login');
        return loginRes.data.data.token;
      }
    } catch (loginError) {
      // Login failed, try signup
      console.log('⚠️  Login failed, trying signup...');
    }

    // Try signup + OTP (simplified - may need actual OTP)
    console.log('⚠️  Auto token generation not fully implemented');
    console.log('   Please provide TEST_USER_TOKEN manually');
    return null;
  } catch (error) {
    console.error('❌ Error getting token:', error.message);
    return null;
  }
}

async function testCreateIngress(ingressType = 'RTMP') {
  try {
    console.log(`\n🧪 Testing ingress creation (${ingressType})...`);
    console.log(`📍 Endpoint: ${API_URL}/api/twitch-stream/ingress`);
    
    const response = await axios.post(
      `${API_URL}/api/twitch-stream/ingress`,
      { ingress_type: ingressType },
      {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${TEST_USER_TOKEN}`,
        },
      }
    );

    if (response.data.success) {
      console.log('✅ Success!');
      console.log('📦 Response:', JSON.stringify(response.data, null, 2));
      
      if (response.data.data) {
        console.log('\n📊 Ingress Details:');
        console.log(`   ingress_id: ${response.data.data.ingress_id}`);
        console.log(`   server_url: ${response.data.data.server_url}`);
        console.log(`   stream_key: ${response.data.data.stream_key?.substring(0, 10)}...`);
      }
      
      return response.data;
    } else {
      console.error('❌ Request failed:', response.data.message || 'Unknown error');
      return null;
    }
  } catch (error) {
    console.error('❌ Error:', error.message);
    
    if (error.response) {
      console.error('📋 Status:', error.response.status);
      console.error('📋 Response:', JSON.stringify(error.response.data, null, 2));
      
      // Check for unique constraint error
      if (error.response.data?.message?.includes('ingress_id') || 
          error.response.data?.error?.includes('unique')) {
        console.error('\n⚠️  Unique constraint violation detected!');
        console.error('   This indicates the fix may not be working correctly.');
      }
    }
    
    return null;
  }
}

async function testMultipleIngress() {
  console.log('\n🔄 Testing multiple ingress creation (should handle duplicates)...');
  
  const results = [];
  
  // Create first ingress
  console.log('\n--- Attempt 1 ---');
  const result1 = await testCreateIngress('RTMP');
  results.push(result1);
  
  // Wait a bit
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // Create second ingress (should clear the first one)
  console.log('\n--- Attempt 2 (should replace first) ---');
  const result2 = await testCreateIngress('RTMP');
  results.push(result2);
  
  // Wait a bit
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // Create third ingress
  console.log('\n--- Attempt 3 (should replace second) ---');
  const result3 = await testCreateIngress('RTMP');
  results.push(result3);
  
  console.log('\n📊 Summary:');
  console.log(`   Attempt 1: ${result1 ? '✅' : '❌'}`);
  console.log(`   Attempt 2: ${result2 ? '✅' : '❌'}`);
  console.log(`   Attempt 3: ${result3 ? '✅' : '❌'}`);
  
  if (result1 && result2 && result3) {
    console.log('\n✅ All tests passed! The fix is working correctly.');
  } else {
    console.log('\n❌ Some tests failed. Check the errors above.');
  }
}

async function main() {
  console.log('🚀 Starting ingress creation tests...');
  console.log(`🌐 API URL: ${API_URL}`);
  
  // Try to get token if not provided
  TEST_USER_TOKEN = await getTestToken();
  
  if (!TEST_USER_TOKEN) {
    console.error('\n❌ ERROR: TEST_USER_TOKEN is required');
    console.log('\nTo get a token:');
    console.log('1. Login via POST /api/users/login with email/password');
    console.log('2. Or use POST /api/users/signup and /api/users/verifyOtp');
    console.log('3. Get token from response.data.data.token');
    console.log('4. Set TEST_USER_TOKEN=your_token_here');
    console.log('\nOr set TEST_EMAIL and TEST_PASSWORD for auto-login');
    process.exit(1);
  }
  
  console.log(`🔑 Using token: ${TEST_USER_TOKEN.substring(0, 20)}...`);
  
  // Test single ingress creation
  await testCreateIngress('RTMP');
  
  // Test multiple ingress creation (stress test)
  await testMultipleIngress();
  
  console.log('\n✨ Tests completed!');
}

main().catch(console.error);
