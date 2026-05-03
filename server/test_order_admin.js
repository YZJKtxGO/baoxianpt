const http = require('http');

// 先登录获取token（使用管理员账号）
const loginData = JSON.stringify({
  user_phone: '13800138000',
  user_password: '123456'
});

const loginOptions = {
  hostname: 'localhost',
  port: 3000,
  path: '/api/auth/login',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(loginData)
  }
};

const loginReq = http.request(loginOptions, (loginRes) => {
  let loginBody = '';
  loginRes.on('data', (chunk) => {
    loginBody += chunk;
  });
  loginRes.on('end', () => {
    console.log('Login response:', loginBody);
    const loginResult = JSON.parse(loginBody);
    const token = loginResult.token;
    
    // 然后使用token获取订单详情
    const orderOptions = {
      hostname: 'localhost',
      port: 3000,
      path: '/api/orders/4',
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    };
    
    const orderReq = http.request(orderOptions, (orderRes) => {
      let orderBody = '';
      orderRes.on('data', (chunk) => {
        orderBody += chunk;
      });
      orderRes.on('end', () => {
        console.log('Order detail response:', orderBody);
      });
    });
    
    orderReq.on('error', (e) => {
      console.error('Order request error:', e.message);
    });
    
    orderReq.end();
  });
});

loginReq.on('error', (e) => {
  console.error('Login request error:', e.message);
});

loginReq.write(loginData);
loginReq.end();