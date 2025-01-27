import React, { useState } from 'react';
import { View, TextInput, StyleSheet, TouchableOpacity, Text, Alert } from 'react-native';
import { UserService } from '@/services/userService';
import {Link, router} from 'expo-router';

// 登录页面组件
export default function Login() {
  // 状态管理
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // 处理登录逻辑
  const handleLogin = async () => {
    try {
      setError('');
      setIsLoading(true);

      // 验证输入
      if (!username.trim() || !password.trim()) {
        setError('提示：请填写完整信息');
        return;
      }

      console.log('开始登录流程:', {
        username: username.trim(),
        passwordLength: password.trim().length
      });
      
      const user = await UserService.login({ 
        username: username.trim(), 
        password: password.trim() 
      });
      
      console.log('登录响应:', {
        success: !!user,
        userData: user ? '已接收' : '未接收'
      });
      
      if (user) {
        router.replace('/');
      } else {
        setError('登录失败：未收到用户数据');
      }
    } catch (err) {
      console.error('登录错误:', {
        name: err instanceof Error ? err.name : 'Unknown',
        message: err instanceof Error ? err.message : String(err)
      });
      setError('登录失败:用户名或密码错误');
    } finally {
      setIsLoading(false);
    }
  };

  // @ts-ignore
  return (
    <View style={styles.container}>
      {/* 用户名输入框 */}
      <TextInput
        style={styles.input}
        placeholder="用户名"
        value={username}
        onChangeText={setUsername}
      />
      {/* 密码输入框 */}
      <TextInput
        style={styles.input}
        placeholder="密码"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />
      {/* 错误信息 */}
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
      {/* 登录按钮 */}
      <TouchableOpacity 
        style={[styles.button, isLoading && styles.buttonDisabled]} 
        onPress={handleLogin}
        disabled={isLoading}
      >
        <Text style={styles.buttonText}>
          {isLoading ? '登录中...' : '登录'}
        </Text>
      </TouchableOpacity>
      <Link href="/" style={styles.backText}>返回主页</Link>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 10,
    borderRadius: 6,
    marginBottom: 10,
  },
  button: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 6,
    alignItems: 'center',
    marginTop: 10,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
  },
  link: {
    color: '#007AFF',
    textAlign: 'center',
    marginTop: 20,
  },
  errorText: {
    color: '#ff4444',
    fontSize: 12,
    marginBottom: 10,
  },
  buttonDisabled: {
    backgroundColor: '#cccccc',
  },
  backText:{
    color: '#007AFF',
    textAlign: 'center',
    fontSize: 16,
  }
}); 