import axios from 'axios';
import * as Crypto from 'expo-crypto';
import { User, LoginForm } from '@/types/user';
import { Platform } from 'react-native';

// API配置 - 根据运行环境选择正确的URL
const API_BASE_URL = 'http://103.45.162.207:44469';

// 密码加密函数
async function hashPassword(password: string): Promise<string> {
  return await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    password
  );//!Lwf3118196814
}

export class UserService {
  // 用户登录方法
  static async login(form: LoginForm): Promise<User | null> {
    try {
      console.log('尝试登录:', { 
        url: `${API_BASE_URL}/login`,
        data: { username: form.username } 
      });
      
      // 对密码进行加密
      const hashedPassword = await hashPassword(form.password);
      
      const response = await axios.post<User>(`${API_BASE_URL}/login`, {
        username: form.username,
        password: hashedPassword
      });
      
      console.log('登录响应:', {
        status: response.status,
        data: response.data
      });
      
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        console.error('登录失败:', {
          status: error.response?.status,
          data: error.response?.data,
          message: error.message
        });
      }
      throw error;
    }
  }

  // 退出登录方法
  static async logout(): Promise<void> {
    try {
      await axios.delete(`${API_BASE_URL}/logout`);
    } catch (error) {
      console.error('Logout failed:', error);
    }
  }

  // 获取当前登录用户信息
  static async getCurrentUser(): Promise<User | null> {
    try {
      const response = await axios.get<User>(`${API_BASE_URL}/current-user`);
      return response.data;
    } catch (error) {
      return null;
    }
  }

  // 获取所有用户列表
  static async getUsers(): Promise<User[]> {
    try {
      const response = await axios.get<User[]>(`${API_BASE_URL}/users`);
      return response.data;
    } catch (error) {
      return [];
    }
  }
}
