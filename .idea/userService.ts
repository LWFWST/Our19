import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';
import { User, LoginForm, RegisterForm, UserRole, UserStatus } from '@/types/user';

// 存储键名常量
const USERS_STORAGE_KEY = '@users';
const CURRENT_USER_KEY = '@currentUser';

// 密码加密函数
async function hashPassword(password: string): Promise<string> {
  return await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    password
  );
}

export class UserService {
  // 用户登录方法
  static async login(form: LoginForm): Promise<User | null> {
    try {
      const users = await this.getUsers();
      // 查找匹配的用户
      const hashedPassword = await hashPassword(form.password);
      const user = users.find(u => u.username === form.username && u.password === hashedPassword);
      if (user) {
        // 保存当前登录用户信息
        await AsyncStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
      }
      return user || null;
    } catch (error) {
      return null;
    }
  }

  // 退出登录方法
  static async logout(): Promise<void> {
    await AsyncStorage.removeItem(CURRENT_USER_KEY);
  }

  // 获取当前登录用户信息
  static async getCurrentUser(): Promise<User | null> {
    try {
      const userJson = await AsyncStorage.getItem(CURRENT_USER_KEY);
      return userJson ? JSON.parse(userJson) : null;
    } catch (error) {
      return null;
    }
  }

  // 私有方法：获取所有用户列表
  private static async getUsers(): Promise<User[]> {
    try {
      const usersJson = await AsyncStorage.getItem(USERS_STORAGE_KEY);
      return usersJson ? JSON.parse(usersJson) : [];
    } catch (error) {
      return [];
    }
  }

  // 密码重置功能已移除 - 根据用户要求删除
  // 原包含requestPasswordReset和resetPassword方法，已不再需要
}
