const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

// 定义服务器端口和用户数据文件路径
const PORT = 3000;
const USER_DATA_PATH = path.join(__dirname, './assets/auth/user.json');
const ARTICLES_DATA_PATH = path.join(__dirname, './assets/articles.json');

// 密码加密函数
function hashPassword(password) {
  return crypto
    .createHash('sha256')
    .update(password)
    .digest('hex')
    .toLowerCase();
}

// 用于验证密码的函数
function verifyPassword(inputHashedPassword, storedPassword) {
  // 由于客户端已经发送了哈希值，我们只需要对存储的密码进行哈希
  const hashedStored = hashPassword(storedPassword);
  console.log('密码验证:', {
    inputHashedPassword,
    storedPassword,
    hashedStored,
    isMatch: inputHashedPassword === hashedStored
  });
  return inputHashedPassword === hashedStored;
}

const server = http.createServer(async (req, res) => {
  // 配置CORS跨域请求头
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  // 处理预检请求
  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  // 设置默认响应类型为JSON
  res.setHeader('Content-Type', 'application/json');

  try {
    // 收集请求体数据
    let body = '';
    req.on('data', chunk => body += chunk);
    
    // 等待请求体数据接收完成
    await new Promise(resolve => req.on('end', resolve));
    
    const { url, method } = req;
    // 获取用户列表接口
    if (method === 'GET' && url === '/users') {
      const data = await fs.promises.readFile(USER_DATA_PATH, 'utf8');
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(data);
    }
    // 用户登录接口
    else if (method === 'POST' && url === '/login') {
      const { username, password: hashedPassword } = JSON.parse(body);
      const users = JSON.parse(await fs.promises.readFile(USER_DATA_PATH, 'utf8'));
      
      console.log('收到登录请求:', { username, hashedPassword });
      console.log('当前用户列表:', users);
      
      // 查找匹配的用户
      const user = users.find(u => {
        console.log('比对用户:', { 
          current: { username: u.username, password: u.password },
          input: { username, hashedPassword }
        });
        return u.username === username && verifyPassword(hashedPassword, u.password);
      });
      
      if (user) {
        users.forEach(u => u.isLoggedIn = false);
        user.isLoggedIn = true;
        await fs.promises.writeFile(USER_DATA_PATH, JSON.stringify(users, null, 2));
        
        const { password: _, ...safeUser } = user;
        console.log('登录成功，返回用户信息:', safeUser);
        res.writeHead(200);
        res.end(JSON.stringify(safeUser));
      } else {
        console.log('登录失败: 未找到匹配的用户');
        res.writeHead(401);
        res.end(JSON.stringify({ error: '用户名或密码错误' }));
      }
    }
    // 获取当前登录用户接口
    else if (method === 'GET' && url === '/current-user') {
      const users = JSON.parse(await fs.promises.readFile(USER_DATA_PATH, 'utf8'));
      const [currentUser] = users.filter(u => u.isLoggedIn);
      
      if (currentUser) {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(currentUser));
      } else {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'No logged in user' }));
      }
    }
    // 用户登出接口
    else if (method === 'DELETE' && url === '/logout') {
      const users = JSON.parse(await fs.promises.readFile(USER_DATA_PATH, 'utf8'));
      const updatedUsers = users.map(u => ({ ...u, isLoggedIn: false }));
      
      await fs.promises.writeFile(USER_DATA_PATH, JSON.stringify(updatedUsers));
      res.writeHead(204);
      res.end();
    }
    // 处理未知路由
    else {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Not found' }));
    }
  } catch (error) {
    // 错误处理
    res.writeHead(500, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: error.message }));
  }
});

// 启动服务器
server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
