const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = 3000;

// 定义服务器端口和用户数据文件路径
const USER_DATA_PATH = path.join(__dirname, './assets/auth/user.json');
const ARTICLES_DATA_PATH = path.join(__dirname, './assets/articles.json');
const MESSAGE_DATA_PATH = path.join(__dirname, './assets/message/message.json')
const ALUMNI_DATA_PATH = path.join(__dirname, "./assets/message/alumni_book.json")
const GAME_SCORES_PATH = path.join(__dirname, './assets/game/scores.json');
const SOKOBAN_MAPS_PATH = path.join(__dirname, './assets/game/sokoban_maps.json');

// 确保游戏分数文件存在
if (!fs.existsSync(GAME_SCORES_PATH)) {
  const dir = path.dirname(GAME_SCORES_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(GAME_SCORES_PATH, '[]');
}

// 确保推箱子地图文件存在
if (!fs.existsSync(SOKOBAN_MAPS_PATH)) {
  const dir = path.dirname(SOKOBAN_MAPS_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(SOKOBAN_MAPS_PATH, JSON.stringify([
    {
      id: "1",
      name: "Level 1",
      map: [
        ["#", "#", "#", "#", "#"],
        ["#", " ", " ", " ", "#"],
        ["#", " ", "@", " ", "#"],
        ["#", " ", "$", ".", "#"],
        ["#", "#", "#", "#", "#"]
      ],
      difficulty: "easy"
    }
  ]), null ,2);
}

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

// 处理文件上传的函数
async function handleFileUpload(req) {
  return new Promise((resolve, reject) => {
    let boundary = req.headers['content-type'].split('boundary=')[1];
    let body = '';
    let fileData = Buffer.from('');
    let fileName = '';
    let isFile = false;

    req.on('data', chunk => {
      if (!isFile) {
        body += chunk;
        // 检查是否到达文件内容部分
        if (body.includes('Content-Type: image/')) {
          isFile = true;
          // 获取文件名
          const nameMatch = body.match(/filename="([^"]+)"/);
          if (nameMatch) {
            fileName = `${Date.now()}-${nameMatch[1]}`;
          }
          // 找到文件内容的开始位置
          const fileStart = body.indexOf('\r\n\r\n') + 4;
          fileData = Buffer.from(body.slice(fileStart));
          body = '';
        }
      } else {
        fileData = Buffer.concat([fileData, chunk]);
      }
    });

    req.on('end', async () => {
      try {
        if (!fileName || !isFile) {
          reject(new Error('没有找到有效的文件'));
          return;
        }

        // 去除文件末尾的boundary
        const endBoundary = `\r\n--${boundary}--\r\n`;
        fileData = fileData.slice(0, fileData.length - endBoundary.length);

        // 确保上传目录存在
        const uploadPath = path.join(__dirname, 'assets/images');
        if (!fs.existsSync(uploadPath)) {
          fs.mkdirSync(uploadPath, { recursive: true });
        }

        const filePath = path.join(uploadPath, fileName);
        await fs.promises.writeFile(filePath, fileData);

        resolve({
          message: '图片上传成功',
          filename: fileName,
          path: `/images/${fileName}`
        });
      } catch (error) {
        reject(error);
      }
    });

    req.on('error', reject);
  });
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

  try {
    const { url, method } = req;

    // 收集请求体数据
    let body = '';
    req.on('data', chunk => body += chunk);
    // 设置默认响应类型为JSON
    res.setHeader('Content-Type', 'application/json');
    // 等待请求体数据接收完成
    await new Promise(resolve => req.on('end', resolve));

    // 处理文件上传请求
    if (method === 'POST' && url === '/upload') {
      try {
        // 检查是否是JSON格式的base64图片数据
        const imageData = JSON.parse(body);
        if (!imageData.image || !imageData.image.startsWith('data:image/')) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: '无效的图片数据' }));
          return;
        }

        // 从base64字符串中提取实际的图片数据
        const base64Data = imageData.image.split(';base64,').pop();
        const imageBuffer = Buffer.from(base64Data, 'base64');
        
        // 生成文件名
        const fileName = `${Date.now()}.png`;
        
        // 确保上传目录存在
        const uploadPath = path.join(__dirname, './assets/images');
        if (!fs.existsSync(uploadPath)) {
          fs.mkdirSync(uploadPath, { recursive: true });
        }

        // 保存文件
        const filePath = path.join(uploadPath, fileName);
        await fs.promises.writeFile(filePath, imageBuffer);

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          message: '图片上传成功',
          filename: fileName,
          path: `/images/${fileName}`
        }));
      } catch (error) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: '上传失败：' + error.message }));
      }
      return;
    }

    // 处理静态文件请求
    if (method === 'GET' && url.startsWith('/images/')) {
      const filePath = path.join(__dirname, 'assets', url);
      try {
        const data = await fs.promises.readFile(filePath);
        const ext = path.extname(filePath).toLowerCase();
        const contentType = {
          '.jpg': 'image/jpeg',
          '.jpeg': 'image/jpeg',
          '.png': 'image/png',
          '.gif': 'image/gif'
        }[ext] || 'application/octet-stream';

        res.writeHead(200, { 'Content-Type': contentType });
        res.end(data);
        return;
      } catch (error) {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: '文件未找到' }));
        return;
      }
    }

    // 获取用户列表接口
    if (method === 'GET' && url === '/users') {
      const data = await fs.promises.readFile(USER_DATA_PATH, 'utf8');
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(data);
    }
    // 用户登录接口
    else if (method === 'POST' && url === '/login') {
      const { username, password: hashedPassword, deviceId } = JSON.parse(body);
      const users = JSON.parse(await fs.promises.readFile(USER_DATA_PATH, 'utf8'));

      // 先验证用户名和密码
      const user = users.find(u => {
        return u.username === username && verifyPassword(hashedPassword, u.password);
      });

      if (!user) {
        res.writeHead(401);
        res.end(JSON.stringify({ error: '用户名或密码错误' }));
        return;
      }

      // 检查设备登录状态
      if (user.isLoggedIn && user.deviceId && user.deviceId !== deviceId) {
        res.writeHead(403);
        res.end(JSON.stringify({ error: '该账号已在其他设备登录' }));
        return;
      }

      // 更新用户登录状态和设备 ID
      user.isLoggedIn = true;
      user.deviceId = deviceId;
      await fs.promises.writeFile(USER_DATA_PATH, JSON.stringify(users, null, 2));

      // 返回用户信息（不包含密码）
      const { password: _, ...safeUser } = user;
      res.writeHead(200);
      res.end(JSON.stringify(safeUser));
    }
    // 用户登出接口
    else if (method === 'DELETE' && url.startsWith('/logout/')) {
      const deviceId = url.split('/')[2];
      const username = url.split('/')[3];
      const users = JSON.parse(await fs.promises.readFile(USER_DATA_PATH, 'utf8'));
      const user = users.find(u => u.username === username && u.deviceId === deviceId && u.isLoggedIn);
      if (user) {
        user.isLoggedIn = false;
        user.deviceId = null;
        await fs.promises.writeFile(USER_DATA_PATH, JSON.stringify(users, null, 2));
        res.writeHead(200);
        res.end();
      }
      else{
        res.writeHead(403);
        res.end(JSON.stringify({ error: '用户不存在或未登录或设备ID不匹配' }));
      }
    }
    // 获取当前登录用户信息
    else if (method === 'POST' && url.startsWith('/current-user')) {
      const { deviceId } = JSON.parse(body);
      const users = JSON.parse(await fs.promises.readFile(USER_DATA_PATH, 'utf8'));
      const user = users.find(u => u.deviceId === deviceId && u.isLoggedIn);
      if(user){
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(user));
      }
      else{
        res.writeHead(403);
        res.end(JSON.stringify({ error: '用户不存在或未登录或设备ID不匹配' }));
      }
    }
    // 强制登录接口
    else if (method === 'POST' && url === '/force-login') {
      const { code, deviceId, form } = JSON.parse(body);
      const users = JSON.parse(await fs.promises.readFile(USER_DATA_PATH, 'utf8'));
      const user = users.find(u => u.username === form.username && verifyPassword(form.password, u.password));
      if (user) {
        if(code === "123456"){
          user.deviceId = deviceId;
          user.isLoggedIn = true;
          await fs.promises.writeFile(USER_DATA_PATH, JSON.stringify(users, null, 2));
          const { password: _, ...safeUser } = user;
          res.writeHead(200);
          res.end(JSON.stringify(safeUser));
        }else{
          res.writeHead(403);
          res.end(JSON.stringify({ error: '验证码错误' }));
        }
      }else{
        res.writeHead(403);
        res.end(JSON.stringify({ error: '用户名或密码错误' }));
      }
    }
    // 获取文章列表接口
    if (method === 'GET' && url === '/articles') {
      try {
        const data = await fs.promises.readFile(ARTICLES_DATA_PATH, 'utf8');
        const articles = JSON.parse(data);
        // 对每篇文章进行预处理
        const processedArticles = articles.map(article => ({
          ...article,
          summary: article.summary || article.content[0]?.text?.slice(0, 100) + '...',
          readingTime: article.readingTime || Math.ceil(
            article.content.reduce((acc, block) => {
              if (block.type === 'paragraph') {
                return acc + (block.text?.length || 0);
              }
              return acc;
            }, 0) / 500
          ) + ' 分钟'
        }));
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(processedArticles));
        return;
      } catch (error) {
        console.error('读取文章列表失败:', error);
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: '获取文章列表失败' }));
        return;
      }
    }
    
    // 获取单篇文章接口
    if (method === 'GET' && url.startsWith('/articles/')) {
      const articleId = url.split('/')[2];
      try {
        const data = await fs.promises.readFile(ARTICLES_DATA_PATH, 'utf8');
        const articles = JSON.parse(data);
        const article = articles.find(a => a.id === articleId);
        
        if (article) {
          // 确保文章具有所有必要的字段
          const processedArticle = {
            ...article,
            summary: article.summary || article.content[0]?.text?.slice(0, 100) + '...',
            readingTime: article.readingTime || Math.ceil(
              article.content.reduce((acc, block) => {
                if (block.type === 'paragraph') {
                  return acc + (block.text?.length || 0);
                }
                return acc;
              }, 0) / 500
            ) + ' 分钟',
            tags: article.tags || [],
            authorAvatar: article.authorAvatar || `https://picsum.photos/100?random=${article.id}`
          };
          
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify(processedArticle));
          return;
        } else {
          res.writeHead(404, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: '文章不存在' }));
          return;
        }
      } catch (error) {
        console.error('读取文章详情失败:', error);
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: '获取文章详情失败' }));
      }
    }
    else if (method === 'GET' && url === '/messages'){
      const data = await fs.promises.readFile(MESSAGE_DATA_PATH);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(data);
    }
    else if (method === 'GET' && url.startsWith('/messages/target/')){
      const messageTarget = url.split('/')[3];
      const messages = JSON.parse(await fs.promises.readFile(MESSAGE_DATA_PATH, 'utf8'));
      const filteredMessages = messages.filter(m => m.target === messageTarget);
      if (filteredMessages.length > 0) {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(filteredMessages));
      } else {
        res.writeHead(404);
        res.end(JSON.stringify({ error: 'No messages found for this target' }));
      }
    }
    else if (method === 'GET' && url.startsWith('/messages/id/')) {
      const id = url.split('/')[3];
      const messages = JSON.parse(await fs.promises.readFile(MESSAGE_DATA_PATH, 'utf8'));
      const message = messages.find(m => m.id === id);
      
      if (message) {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(message));
      } else {
        res.writeHead(404);
        res.end(JSON.stringify({ error: 'Message not found' }));
      }
    }
    else if (method === 'GET' && url.startsWith('/messages/user/')){
      const user = url.split('/')[3];
      const messages = JSON.parse(await fs.promises.readFile(MESSAGE_DATA_PATH, 'utf8'));
      const filteredMessages = messages.filter(m => m.author === user || m.target === user);
      if (filteredMessages.length > 0) {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(filteredMessages));
      } else {
        res.writeHead(404);
        res.end(JSON.stringify({ error: 'No messages found for this user' }));
      }
    }
    else if (method === 'GET' && url.startsWith('/messages/auth/')){
      const auth = url.split('/')[3];
      const messages = JSON.parse(await fs.promises.readFile(MESSAGE_DATA_PATH, 'utf8'));
      const filteredMessages = messages.filter(m => m.author === auth);
      if (filteredMessages.length > 0) {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(filteredMessages));
      } else {
        res.writeHead(404);
        res.end(JSON.stringify({ error: 'No messages found for this auth' }));
      }
    }
    // 创建新消息接口
    else if (method === 'POST' && url === '/messages') {
      const newMessage = JSON.parse(body);
      const messages = JSON.parse(await fs.promises.readFile(MESSAGE_DATA_PATH, 'utf8'));

      // 生成新ID（找到当前最大ID加1）
      const maxId = Math.max(...messages.map(m => parseInt(m.id)), 0);
      newMessage.id = (maxId + 1).toString();

      messages.push(newMessage);
      await fs.promises.writeFile(MESSAGE_DATA_PATH, JSON.stringify(messages, null, 2));

      res.writeHead(201);
      res.end(JSON.stringify(newMessage));
    }
    else if (method === "DELETE" && url.startsWith("/messages/")) {
      const messageID = url.split('/')[2];
      const messages = JSON.parse(await fs.promises.readFile(MESSAGE_DATA_PATH, 'utf8'));

      // 过滤掉要删除的消息
      const newMessages = messages.filter(m => m.id !== messageID);

      // 如果长度不同说明有删除操作
      if (messages.length !== newMessages.length) {
        await fs.promises.writeFile(MESSAGE_DATA_PATH, JSON.stringify(newMessages, null, 2));
        res.writeHead(204);  // 成功删除使用204 No Content
        res.end();
      } else {
        res.writeHead(404);
        res.end(JSON.stringify({ error: 'Message not found' }));
      }
    }
    else if (method === "GET" && url.startsWith("/alumni/user/")){
      const user= url.split('/')[3];
      const alumnis = JSON.parse(await fs.promises.readFile(ALUMNI_DATA_PATH, 'utf8'));
      const filteredAlumnis = alumnis.filter(a => a.author === user || a.target === user);
      if (filteredAlumnis.length > 0) {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(filteredAlumnis));
      } else {
        res.writeHead(404);
        res.end(JSON.stringify({ error: 'No alumni found for this user' }));
      }
    }
    else if (method === 'GET' && url.startsWith('/alumni/id/')) {
      const alumniId = url.split('/')[3];
      const alumnis = JSON.parse(await fs.promises.readFile(ALUMNI_DATA_PATH, 'utf8'));
      const alumni = alumnis.find(a => a.id === alumniId);
      if (alumni) {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(alumni));
      } else {
        res.writeHead(404);
        res.end(JSON.stringify({ error: 'Alumni not found' }));
      }
    }
    else if (method === "GET" && url.startsWith("/alumni/auth/")){
      const auth = url.split('/')[3];
      const alumnis = JSON.parse(await fs.promises.readFile(ALUMNI_DATA_PATH, 'utf8'));
      const filteredAlumnis = alumnis.filter(a => a.author === auth);
      if (filteredAlumnis.length > 0) {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(filteredAlumnis));
      } else {
        res.writeHead(404);
        res.end(JSON.stringify({ error: 'No alumni found for this auth' }));
      }
    }
    else if (method === "GET" && url.startsWith("/alumni/target/")){
      const target = url.split('/')[3];
      const alumnis = JSON.parse(await fs.promises.readFile(ALUMNI_DATA_PATH, 'utf8'));
      const filteredAlumnis = alumnis.filter(a => a.target === target);
      if (filteredAlumnis.length > 0) {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(filteredAlumnis));
      } else {
        res.writeHead(404);
        res.end(JSON.stringify({ error: 'No alumni found for this target' }));
      }
    }
    else if (method === "GET" && url.startsWith("/alumni/type/")){
      const type = url.split('/')[3];
      const alumnis = JSON.parse(await fs.promises.readFile(ALUMNI_DATA_PATH, 'utf8'));
      const filteredAlumnis = alumnis.filter(a => a.type === type);
      if (filteredAlumnis.length > 0) {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(filteredAlumnis));
      } else {
        res.writeHead(404);
        res.end(JSON.stringify({ error: 'No alumni found for this type' }));
      }
    }
    else if (method === "POST" && url === "/alumnis"){
      const newAlumni = JSON.parse(body);
      const alumnis = JSON.parse(await fs.promises.readFile(ALUMNI_DATA_PATH, 'utf8'));

      // 生成新ID（找到当前最大ID加1）
      const maxId = Math.max(...alumnis.map(m => parseInt(m.id)), 0);
      newAlumni.id = (maxId + 1).toString();

      alumnis.push(newAlumni);
      await fs.promises.writeFile(ALUMNI_DATA_PATH, JSON.stringify(alumnis, null, 2));

      res.writeHead(201);
      res.end(JSON.stringify(newAlumni));
    }
    else if (method === "DELETE" && url.startsWith("/alumni/")){
      const alumniId = url.split('/')[2];
      const alumnis = JSON.parse(await fs.promises.readFile(ALUMNI_DATA_PATH, 'utf8'));
      const newAlumnis = alumnis.filter(a => a.id !== alumniId);
      if (alumnis.length !== newAlumnis.length) {
        await fs.promises.writeFile(ALUMNI_DATA_PATH, JSON.stringify(newAlumnis, null, 2));
        res.writeHead(204);
        res.end();
      } else {
        res.writeHead(404);
        res.end(JSON.stringify({ error: 'Alumni not found' }));
      }
    }
    // 更新用户头像接口
    else if (method === 'PUT' && url.startsWith('/users/') && url.endsWith('/avatar')) {
      const username = url.split('/')[2];
      const { avatar } = JSON.parse(body);
      const users = JSON.parse(await fs.promises.readFile(USER_DATA_PATH, 'utf8'));
      const userIndex = users.findIndex(u => u.username === username);

      if (userIndex === -1) {
        res.writeHead(404);
        res.end(JSON.stringify({ error: '用户不存在' }));
        return;
      }

      users[userIndex].avatar = avatar;
      await fs.promises.writeFile(USER_DATA_PATH, JSON.stringify(users, null, 2));
      res.writeHead(200);
      res.end(JSON.stringify({ message: '头像更新成功' }));
    }
    // 提交游戏分数
    else if (method === 'POST' && url === '/game/2048/score') {
      try {
        const scoreData = JSON.parse(body);
        const scores = JSON.parse(await fs.promises.readFile(GAME_SCORES_PATH, 'utf8'));
        
        const newScore = {
          id: (Math.max(...scores.map(s => parseInt(s.id)), 0) + 1).toString(),
          username: scoreData.username,
          score: scoreData.score,
          time: scoreData.time,
          gameType: '2048'
        };
        
        scores.push(newScore);
        await fs.promises.writeFile(GAME_SCORES_PATH, JSON.stringify(scores, null, 2));
        
        res.writeHead(201, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(newScore));
        return;
      } catch (error) {
        console.error('保存分数失败:', error);
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: '保存分数失败' }));
        return;
      }
    }
    // 获取所有分数
    else if (method === 'GET' && url === '/game/2048/scores') {
      try {
        const scores = JSON.parse(await fs.promises.readFile(GAME_SCORES_PATH, 'utf8'));
        const sortedScores = scores
          .filter(s => s.gameType === '2048')
          .sort((a, b) => b.score - a.score);
        
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(sortedScores));
        return;
      } catch (error) {
        console.error('获取分数失败:', error);
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: '获取分数失败' }));
        return;
      }
    }
    // 获取用户的分数
    else if (method === 'GET' && url.startsWith('/game/2048/scores/')) {
      try {
        const username = url.split('/').pop();
        const scores = JSON.parse(await fs.promises.readFile(GAME_SCORES_PATH, 'utf8'));
        const userScores = scores
          .filter(s => s.gameType === '2048' && s.username === username)
          .sort((a, b) => b.score - a.score);
        
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(userScores));
        return;
      } catch (error) {
        console.error('获取用户分数失败:', error);
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: '获取用户分数失败' }));
        return;
      }
    }
    // 获取推箱子游戏地图
    else if (method === 'GET' && url === '/game/sokoban/maps') {
      try {
        const maps = JSON.parse(await fs.promises.readFile(SOKOBAN_MAPS_PATH, 'utf8'));
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(maps));
        return;
      } catch (error) {
        console.error('获取地图失败:', error);
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: '获取地图失败' }));
        return;
      }
    }
    // 获取特定关卡的地图
    else if (method === 'GET' && url.startsWith('/game/sokoban/maps/')) {
      try {
        const mapId = url.split('/').pop();
        const maps = JSON.parse(await fs.promises.readFile(SOKOBAN_MAPS_PATH, 'utf8'));
        const map = maps.find(m => m.id === mapId);
        
        if (!map) {
          res.writeHead(404, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: '地图不存在' }));
          return;
        }
        
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(map));
        return;
      } catch (error) {
        console.error('获取地图失败:', error);
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: '获取地图失败' }));
        return;
      }
    }
    // 提交推箱子游戏分数
    else if (method === 'POST' && url === '/game/sokoban/score') {
      try {
        const scoreData = JSON.parse(body);
        const scores = JSON.parse(await fs.promises.readFile(GAME_SCORES_PATH, 'utf8'));
        
        const newScore = {
          id: (Math.max(...scores.map(s => parseInt(s.id)), 0) + 1).toString(),
          username: scoreData.username,
          levelId: scoreData.levelId,
          moves: scoreData.moves,
          time: scoreData.time,
          gameType: 'sokoban'
        };
        
        scores.push(newScore);
        await fs.promises.writeFile(GAME_SCORES_PATH, JSON.stringify(scores, null, 2));
        
        res.writeHead(201, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(newScore));
        return;
      } catch (error) {
        console.error('保存分数失败:', error);
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: '保存分数失败' }));
        return;
      }
    }
    // 获取推箱子游戏所有分数
    else if (method === 'GET' && url === '/game/sokoban/scores') {
      try {
        const scores = JSON.parse(await fs.promises.readFile(GAME_SCORES_PATH, 'utf8'));
        const sokobanScores = scores
          .filter(s => s.gameType === 'sokoban')
          .sort((a, b) => {
            // 首先按关卡排序
            if (a.levelId !== b.levelId) {
              return a.levelId.localeCompare(b.levelId);
            }
            // 然后按移动步数排序
            if (a.moves !== b.moves) {
              return a.moves - b.moves;
            }
            // 最后按时间排序
            return a.time - b.time;
          });
        
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(sokobanScores));
        return;
      } catch (error) {
        console.error('获取分数失败:', error);
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: '获取分数失败' }));
        return;
      }
    }
    // 获取用户的推箱子游戏分数
    else if (method === 'GET' && url.startsWith('/game/sokoban/scores/')) {
      try {
        const username = url.split('/').pop();
        const scores = JSON.parse(await fs.promises.readFile(GAME_SCORES_PATH, 'utf8'));
        const userScores = scores
          .filter(s => s.gameType === 'sokoban' && s.username === username)
          .sort((a, b) => {
            if (a.levelId !== b.levelId) {
              return a.levelId.localeCompare(b.levelId);
            }
            if (a.moves !== b.moves) {
              return a.moves - b.moves;
            }
            return a.time - b.time;
          });
        
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(userScores));
        return;
      } catch (error) {
        console.error('获取用户分数失败:', error);
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: '获取用户分数失败' }));
        return;
      }
    }
    else {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Not found' }));
    }

  } catch (error) {
    // 错误处理
    if (!res.headersSent) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: error.message }));
    }
  }
});

// 启动服务器
server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
