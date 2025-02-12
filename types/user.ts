// 用户状态枚举
export enum UserStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  PENDING = 'pending'
}

// 用户角色枚举
export enum UserRole {
  USER = 'user',
  ADMIN = 'admin'
}

// 用户信息接口
export interface User {
  id: string;         // 唯一ID
  username: string;   // 用户名
  password: string;   // 加密后的密码
  name: string;       // 姓名
  email: string;      // 邮箱
  deviceId: string | null;
  avatar: string | null; // 头像
  // 其他用户相关的属性
}

// 登录表单接口
export interface LoginForm {
  username: string;  // 用户名
  password: string;  // 密码
}

// 定义应用路由类型
export type AppRoute = 
  | '/'
  | '/login'
  | '/register'
  | '/reset-password'
  | '/reset-password-confirm'
  | '/profile'
  | '/messages'
  | '/records';
