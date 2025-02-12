import axios from 'axios';
import * as Crypto from 'expo-crypto';
import { User, LoginForm } from '@/types/user';
import { Article } from "@/types/information";
import { API_BASE_URL, API_BASE_URL_ANDROID, getBaseUrl } from "@/CONST/api";
import { Platform } from 'react-native';
import { getDeviceUniqueId } from '@/services/deviceService';

// 密码加密函数
async function hashPassword(password: string): Promise<string> {
  try {
    return await Crypto.digestStringAsync(
      Crypto.CryptoDigestAlgorithm.SHA256,
      password
    );
  } catch (error) {
    console.error('密码加密失败:', error);
    throw new Error('密码处理失败，请重试');
  }
}

export class UserService {
  // 用户登录方法
  static async login(form: LoginForm): Promise<User | null> {
    try {
      let deviceId = await getDeviceUniqueId().catch(() => 'default-device');
      const hashedPassword = await hashPassword(form.password);

      const response = await axios.post<User>(`${getBaseUrl(Platform.OS === 'android')}/login`, {
        username: form.username,
        password: hashedPassword,
        deviceId,
      });
      
      return response.data || null;
    } catch (error: any) {
      console.error('登录失败:', error);
      if (error.response?.status === 401) {
        throw new Error('用户名或密码错误');
      }
      throw error;
    }
  }

  // 退出登录方法
  static async logout(user: User): Promise<void> {
    try {
      let deviceId = await getDeviceUniqueId().catch(() => 'default-device');
      await axios.delete(`${getBaseUrl(Platform.OS === 'android')}/logout/${deviceId}/${user.username}`);
    } catch (error) {
      console.error('登出失败:', error);
    }
  }

  // 获取当前登录用户信息
  static async getCurrentUser(): Promise<User | null> {
    try {
      let deviceId = await getDeviceUniqueId().catch(() => 'default-device');
      const response = await axios.post<User>(`${getBaseUrl(Platform.OS === 'android')}/current-user`, {deviceId} );
      return response.data || null;
    } catch (error) {
      console.error('获取当前用户信息失败:', error);
      return null;
    }
  }

  // 获取所有用户列表
  static async getUsers(): Promise<User[]> {
    try {
      const response = await axios.get<User[]>(`${getBaseUrl(Platform.OS === 'android')}/users`);
      return response.data || [];
    } catch (error) {
      console.error('获取用户列表失败:', error);
      return [];
    }
  }

  // 获取文章列表
  static async getArticles(): Promise<Article[]> {
    try {
      const response = await axios.get<Article[]>(`${getBaseUrl(Platform.OS === 'android')}/articles`);
      return response.data || [];
    } catch (error) {
      console.error('获取文章列表失败:', error);
      return [];
    }
  }

  // 获取单篇文章
  static async getArticleById(id: string): Promise<Article | null> {
    try {
      const response = await axios.get<Article>(`${getBaseUrl(Platform.OS === 'android')}/articles/${id}`);
      return response.data;
    } catch (error) {
      console.error('获取文章详情失败:', error);
      return null;
    }
  }

  static async forceLogin(code: string, deviceId: string, form: LoginForm): Promise<User | null> {
    try {
      const hashedPassword = await hashPassword(form.password);
      const response = await axios.post<User>(`${getBaseUrl(Platform.OS === 'android')}/force-login`, {
        code,
        deviceId,
        form: {
          username: form.username,
          password: hashedPassword
        }
      });
      return response.data || null;
    } catch (error) {
      console.error('强制登录失败:', error);
      return null;
    }
  }

  // 更新用户头像
  static async updateAvatar(username: string, avatarPath: string): Promise<void> {
    try {
      await axios.put(`${getBaseUrl(Platform.OS === 'android')}/users/${username}/avatar`, {
        avatar: avatarPath
      });
    } catch (error) {
      console.error('更新头像失败:', error);
      throw new Error('头像更新失败');
    }
  }
}
