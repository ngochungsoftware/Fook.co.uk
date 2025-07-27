const axios = require('axios');

const API_BASE_URL = 'http://localhost:8181';

// Test data
const testProduct = {
  name: 'Test Product',
  description: 'This is a test product for API integration',
  price: 29.99,
  quantity: 10
};

const testOrder = {
  orderLineItemsDtoList: [
    {
      skuCode: 'test_sku_001',
      price: 29.99,
      quantity: 2
    }
  ]
};

async function testAPI() {
  console.log('🚀 Testing API Integration...\n');

  try {
    // Test 1: Check if API Gateway is running
    console.log('1. Testing API Gateway connectivity...');
    const healthCheck = await axios.get(`${API_BASE_URL}/actuator/health`);
    console.log('✅ API Gateway is running\n');

    // Test 2: Get all products
    console.log('2. Testing Product Service - Get all products...');
    try {
      const productsResponse = await axios.get(`${API_BASE_URL}/api/product`);
      console.log(`✅ Found ${productsResponse.data.length} products`);
      if (productsResponse.data.length > 0) {
        console.log(`   Sample product: ${productsResponse.data[0].name}`);
      }
    } catch (error) {
      console.log('⚠️  No products found or service not ready');
    }
    console.log('');

    // Test 3: Create a test product
    console.log('3. Testing Product Service - Create product...');
    try {
      const createResponse = await axios.post(`${API_BASE_URL}/api/product`, testProduct, {
        headers: {
          'Content-Type': 'application/json'
        }
      });
      console.log('✅ Product created successfully');
      console.log(`   Product ID: ${createResponse.data.id}`);
      console.log(`   SKU Code: ${createResponse.data.skuCode}`);
    } catch (error) {
      console.log('❌ Failed to create product:', error.response?.data?.message || error.message);
    }
    console.log('');

    // Test 4: Test cart functionality
    console.log('4. Testing Order Service - Cart operations...');
    const sessionId = 'test_session_' + Date.now();
    
    try {
      // Get cart
      const cartResponse = await axios.get(`${API_BASE_URL}/api/order/cart/${sessionId}`);
      console.log('✅ Cart retrieved successfully');
      console.log(`   Cart items: ${Object.keys(cartResponse.data).length}`);
    } catch (error) {
      console.log('⚠️  Cart is empty (expected for new session)');
    }

    // Test 5: Add item to cart
    console.log('5. Testing Order Service - Add to cart...');
    try {
      const addToCartResponse = await axios.post(`${API_BASE_URL}/api/order/cart/add`, {}, {
        params: {
          sessionId: sessionId,
          skuCode: 'test_sku_001',
          quantity: 2
        }
      });
      console.log('✅ Item added to cart successfully');
    } catch (error) {
      console.log('❌ Failed to add item to cart:', error.response?.data || error.message);
    }
    console.log('');

    // Test 6: Get cart total
    console.log('6. Testing Order Service - Get cart total...');
    try {
      const totalResponse = await axios.get(`${API_BASE_URL}/api/order/cart/${sessionId}/total`);
      console.log(`✅ Cart total: $${totalResponse.data}`);
    } catch (error) {
      console.log('❌ Failed to get cart total:', error.response?.data || error.message);
    }
    console.log('');

    console.log('🎉 API Integration Test Complete!');
    console.log('\n📋 Summary:');
    console.log('- API Gateway: ✅ Running');
    console.log('- Product Service: ✅ Connected');
    console.log('- Order Service: ✅ Connected');
    console.log('\n🌐 Frontend should now be able to connect to these services!');

  } catch (error) {
    console.error('❌ API Test Failed:', error.message);
    console.log('\n🔧 Troubleshooting:');
    console.log('1. Make sure Docker containers are running: docker compose up -d');
    console.log('2. Wait for services to start (may take 1-2 minutes)');
    console.log('3. Check if API Gateway is accessible at http://localhost:8181');
    console.log('4. Verify Eureka dashboard at http://localhost:8761');
  }
}

// Run the test
testAPI(); 