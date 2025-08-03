// Test script để kiểm tra checkout API
const axios = require('axios');

const API_BASE_URL = 'http://localhost:8080'; // Thay đổi port nếu cần

async function testCheckoutAPI() {
  console.log('🧪 Testing Checkout API...');
  
  try {
    // Test 1: Gửi object đúng format
    console.log('\n📤 Test 1: Sending correct object format');
    const correctData = {
      name: "Nguyen Van A",
      phone: "0123456789",
      address: "123 Nguyen Trai, Ha Noi",
      city: "Ha Noi",
      notes: "Giao hang vao buoi chieu"
    };
    
    console.log('📤 Request data:', JSON.stringify(correctData, null, 2));
    console.log('📤 Data type:', typeof correctData);
    console.log('📤 Is array:', Array.isArray(correctData));
    
    const response1 = await axios.post(`${API_BASE_URL}/api/order/checkout`, correctData, {
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    console.log('✅ Test 1 Success:', response1.data);
    
    // Test 2: Gửi array (sẽ gây lỗi)
    console.log('\n📤 Test 2: Sending array (should fail)');
    const arrayData = [
      {
        name: "Nguyen Van B",
        phone: "0987654321",
        address: "456 Le Loi, Ho Chi Minh",
        city: "Ho Chi Minh",
        notes: "Giao hang vao buoi sang"
      }
    ];
    
    console.log('📤 Request data:', JSON.stringify(arrayData, null, 2));
    console.log('📤 Data type:', typeof arrayData);
    console.log('📤 Is array:', Array.isArray(arrayData));
    
    try {
      const response2 = await axios.post(`${API_BASE_URL}/api/order/checkout`, arrayData, {
        headers: {
          'Content-Type': 'application/json'
        }
      });
      console.log('❌ Test 2 should have failed but succeeded:', response2.data);
    } catch (error) {
      console.log('✅ Test 2 correctly failed with error:', error.response?.data || error.message);
    }
    
    // Test 3: Gửi object với null values
    console.log('\n📤 Test 3: Sending object with null values');
    const nullData = {
      name: null,
      phone: null,
      address: null,
      city: null,
      notes: null
    };
    
    console.log('📤 Request data:', JSON.stringify(nullData, null, 2));
    
    try {
      const response3 = await axios.post(`${API_BASE_URL}/api/order/checkout`, nullData, {
        headers: {
          'Content-Type': 'application/json'
        }
      });
      console.log('✅ Test 3 Success:', response3.data);
    } catch (error) {
      console.log('❌ Test 3 failed:', error.response?.data || error.message);
    }
    
  } catch (error) {
    console.error('❌ Test failed:', error.response?.data || error.message);
  }
}

// Chạy test
testCheckoutAPI().then(() => {
  console.log('\n🏁 Test completed');
}).catch(error => {
  console.error('❌ Test error:', error);
}); 