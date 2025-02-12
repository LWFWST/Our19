import React, { useState, useEffect } from 'react';
import { View, TextInput, StyleSheet, TouchableOpacity, Text, Alert, ActivityIndicator } from 'react-native';
import { UserService } from '@/services/userService';
import { Link, router } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';

// 登录页面组件
export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isInitialCheck, setIsInitialCheck] = useState(true);

  useEffect(() => {
    const checkExistingSession = async () => {
      try {
        const storedUser = await AsyncStorage.getItem('currentUser');
        if (storedUser) {
          const user = JSON.parse(storedUser);
          const currentUser = await UserService.getCurrentUser();
          if (currentUser) {
            requestAnimationFrame(() => {
              router.replace('/');
            });
            return;
          }
        }
      } catch (error) {
        console.error('检查会话状态失败:', error);
      } finally {
        setIsInitialCheck(false);
      }
    };

    checkExistingSession();
  }, []);

  const handleLogin = async () => {
    if (isLoading) return;

    try {
      setError('');
      setIsLoading(true);

      if (!username.trim() || !password.trim()) {
        setError('请填写用户名和密码');
        return;
      }

      const user = await UserService.login({
        username: username.trim(),
        password: password.trim(),
      });

      if (user) {
        await AsyncStorage.setItem('currentUser', JSON.stringify(user));
        requestAnimationFrame(() => {
          router.replace('/');
        });
      } else {
        setError('登录失败：服务器未返回用户信息');
      }
    } catch (err: any) {
      console.error('登录错误:', err);
      if (err.response?.data?.error) {
        setError(err.response.data.error);
      } else {
        setError('登录失败，请检查网络连接后重试');
      }
    } finally {
      setIsLoading(false);
    }
  };

  if (isInitialCheck) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.formContainer}>
        <Text style={styles.title}>欢迎登录</Text>
        <TextInput
          style={[styles.input, error && styles.inputError]}
          placeholder="用户名"
          value={username}
          onChangeText={setUsername}
          editable={!isLoading}
          autoCapitalize="none"
        />
        <TextInput
          style={[styles.input, error && styles.inputError]}
          placeholder="密码"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          editable={!isLoading}
        />
        {error ? (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
            {error.includes('其他设备登录') && (
              <TouchableOpacity
                style={styles.forceLoginButton}
                onPress={() => router.push({
                  pathname: '/force-login',
                  params: {
                    username: username.trim(),
                    password: password.trim()
                  }
                })}
              >
                <Text style={styles.forceLoginText}>强制登录此设备</Text>
              </TouchableOpacity>
            )}
          </View>
        ) : null}
        <TouchableOpacity
          style={[styles.button, isLoading && styles.buttonDisabled]}
          onPress={handleLogin}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.buttonText}>登录</Text>
          )}
        </TouchableOpacity>
        <Link href="/" asChild>
          <TouchableOpacity style={styles.backButton}>
            <Text style={styles.backText}>返回主页</Text>
          </TouchableOpacity>
        </Link>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8f9fa',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#f8f9fa',
    },
    formContainer: {
        padding: 32,
        justifyContent: 'center',
        flex: 1,
    },
    title: {
        fontSize: 28,
        fontWeight: '700',
        color: '#333',
        marginBottom: 32,
        textAlign: 'center',
    },
    input: {
        backgroundColor: '#ffffff',
        borderRadius: 12,
        padding: 16,
        fontSize: 16,
        borderWidth: 1,
        borderColor: '#e9ecef',
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
    },
    inputError: {
        borderColor: '#ff4444',
    },
    button: {
        backgroundColor: '#007AFF',
        borderRadius: 12,
        padding: 18,
        alignItems: 'center',
        marginTop: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    buttonText: {
        color: '#ffffff',
        fontSize: 16,
        fontWeight: '600',
    },
    buttonDisabled: {
        backgroundColor: '#cccccc',
    },
    errorContainer: {
        backgroundColor: '#ffe3e6',
        borderRadius: 8,
        padding: 12,
        marginBottom: 16,
    },
    errorText: {
        color: '#dc3545',
        fontSize: 14,
        fontWeight: '500',
    },
    backButton: {
        marginTop: 16,
        padding: 8,
        alignItems: 'center',
    },
    backText: {
        color: '#007AFF',
        fontSize: 16,
    },
    forceLoginButton: {
        marginTop: 8,
        padding: 8,
    },
    forceLoginText: {
        color: '#007AFF',
        fontWeight: '500',
        textDecorationLine: 'underline',
    },
}); 