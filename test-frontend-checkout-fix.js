// Test script để kiểm tra frontend checkout sau khi sửa lỗi
const axios = require('axios');

const API_BASE_URL = 'http://localhost:8080'; // Thay đổi port nếu cần

async function testFrontendCheckoutFix() {
  console.log('🧪 Testing Frontend Checkout Fix...');
  
  try {
    // Test 1: Gửi object đúng format với dữ liệu thực tế
    console.log('\n📤 Test 1: Sending correct object format with real data');
    const correctData = {
      name: "Lê Hùng",
      phone: "0346782532",
      address: "123 Nguyen Trai, Ha Noi",
      city: "Hà Nội",
      notes: "Giao hàng vào buổi chiều"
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
    
    // Test 2: Gửi object với null values
    console.log('\n📤 Test 2: Sending object with null values');
    const nullData = {
      name: null,
      phone: null,
      address: null,
      city: null,
      notes: null
    };
    
    console.log('📤 Request data:', JSON.stringify(nullData, null, 2));
    
    try {
      const response2 = await axios.post(`${API_BASE_URL}/api/order/checkout`, nullData, {
        headers: {
          'Content-Type': 'application/json'
        }
      });
      console.log('✅ Test 2 Success:', response2.data);
    } catch (error) {
      console.log('❌ Test 2 failed as expected:', error.response?.data || error.message);
    }
    
    // Test 3: Gửi object với empty strings
    console.log('\n📤 Test 3: Sending object with empty strings');
    const emptyData = {
      name: "",
      phone: "",
      address: "",
      city: "",
      notes: ""
    };
    
    console.log('📤 Request data:', JSON.stringify(emptyData, null, 2));
    
    try {
      const response3 = await axios.post(`${API_BASE_URL}/api/order/checkout`, emptyData, {
        headers: {
          'Content-Type': 'application/json'
        }
      });
      console.log('✅ Test 3 Success:', response3.data);
    } catch (error) {
      console.log('❌ Test 3 failed as expected:', error.response?.data || error.message);
    }
    
    // Test 4: Gửi array (sẽ gây lỗi JSON parsing)
    console.log('\n📤 Test 4: Sending array (should cause JSON parsing error)');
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
      const response4 = await axios.post(`${API_BASE_URL}/api/order/checkout`, arrayData, {
        headers: {
          'Content-Type': 'application/json'
        }
      });
      console.log('❌ Test 4 should have failed but succeeded:', response4.data);
    } catch (error) {
      console.log('✅ Test 4 correctly failed with JSON parsing error:', error.response?.data || error.message);
    }
    
  } catch (error) {
    console.error('❌ Test failed:', error.response?.data || error.message);
  }
}

// Chạy test
testFrontendCheckoutFix().then(() => {
  console.log('\n🏁 Frontend test completed');
}).catch(error => {
  console.error('❌ Frontend test error:', error);
}); 