# HTTP 服务器使用说明

## 获取用户信息

1. 启动服务器：
   ```bash
   node server/index.js
   ```

2. 发送GET请求获取用户信息：
   ```bash
   curl http://localhost:3000/users
   ```

   或者使用浏览器访问：
   ```
   http://localhost:3000/users
   ```

## 服务器响应

成功响应示例：
```json
[
  {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com"
  },
  {
    "id": 2,
    "name": "Jane Smith",
    "email": "jane@example.com"
  }
]
```

错误响应示例：
```json
{
  "error": "Not found"
}
```

## 注意事项
- 服务器默认运行在 3000 端口
- 仅支持 GET /users 请求
- 用户数据存储在 assets/auth/user.json 文件中
