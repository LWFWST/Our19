import { Platform } from 'react-native';
import * as Application from 'expo-application';
import AsyncStorage from '@react-native-async-storage/async-storage';
// 生成并保存唯一标识
export async function getDeviceUniqueId(): Promise<string> {
  const STORAGE_KEY = 'persistentDeviceId';
  
  try {
    // 修改为正确的 API 调用
    const storedId = await AsyncStorage.getItem(STORAGE_KEY);
    if (storedId) return storedId;
    // 生成新的设备 ID
    const deviceId = [...Array(16)]
      .map(() => Math.floor(Math.random() * 256).toString(16).padStart(2, '0'))
      .join('');
    
    // 保存设备 ID
    await AsyncStorage.setItem(STORAGE_KEY, deviceId);
    return deviceId;
    
  } catch (error) {
    console.error('获取设备ID时出错:', error);
    // 返回一个临时的随机 ID 作为后备方案
    return Math.random().toString(36).substring(2);
  }
}
