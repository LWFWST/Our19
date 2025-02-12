import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput } from 'react-native';
import { UserService } from '@/services/userService';
import { getDeviceUniqueId } from '@/services/deviceService';
import { Link, router, useLocalSearchParams, useNavigation } from 'expo-router';

const CODE_LENGTH = 6;

export default function ForceLogin() {
  const [code, setCode] = useState<string[]>(Array(CODE_LENGTH).fill(''));
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const inputs = useRef<TextInput[]>([]);
  const { username, password } = useLocalSearchParams<{
    username: string;
    password: string;
  }>();
  const navigation = useNavigation();

  useEffect(() => {
    navigation.setOptions({
      title: '安全验证',
      headerStyle: {
        backgroundColor: '#f5f5f5',
      },
      headerTitleStyle: {
        fontWeight: '600',
        color: '#1a1a1a',
      }
    });
  }, [navigation]);

  const handleCodeChange = (text: string, index: number) => {
    const newCode = [...code];
    newCode[index] = text;
    setCode(newCode);

    if (text && index < CODE_LENGTH - 1) {
      inputs.current[index + 1]?.focus();
    }
  };

  const handleSubmit = async () => {
    try {
      setIsLoading(true);
      setError('');
      const verificationCode = code.join('');
      const deviceId = await getDeviceUniqueId();
      console.log(username, password);
      console.log(verificationCode, deviceId);
      if (!username || !password) {
        throw new Error('缺少登录凭证');
      }

      const user = await UserService.forceLogin(
        verificationCode, 
        deviceId,
        { username, password }
      );
      if (user) {
        router.replace('/');
      }
    } catch (err) {
      setError((err as any).message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>设备冲突验证</Text>
      <Text style={styles.subtitle}>请输入发送到您邮箱的6位验证码</Text>
      
      <View style={styles.codeContainer}>
        {Array(CODE_LENGTH).fill(0).map((_, i) => (
          <TextInput
            key={i}
            style={[styles.codeInput, error && styles.errorInput]}
            keyboardType="number-pad"
            maxLength={1}
            value={code[i]}
            onChangeText={(text) => handleCodeChange(text, i)}
            ref={(ref) => ref && (inputs.current[i] = ref)}
            selectTextOnFocus
          />
        ))}
      </View>

      {error && <Text style={styles.errorText}>{error}</Text>}

      <TouchableOpacity
        style={[styles.button, (isLoading || code.some(c => !c)) && styles.buttonDisabled]}
        onPress={handleSubmit}
        disabled={isLoading || code.some(c => !c)}
      >
        <Text style={styles.buttonText}>
          {isLoading ? '验证中...' : '立即验证'}
        </Text>
      </TouchableOpacity>
      <Link href="/" style={styles.backText}>返回主页</Link>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 32,
    justifyContent: 'center',
    backgroundColor: '#f8f9fa',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    lineHeight: 24,
    marginBottom: 40,
  },
  codeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 30,
  },
  codeInput: {
    width: 56,
    height: 64,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#e9ecef',
    backgroundColor: '#ffffff',
    fontSize: 24,
    fontWeight: '600',
    color: '#1a1a1a',
    textAlign: 'center',
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 2,
  },
  errorInput: {
    borderColor: '#ff4444',
  },
  button: {
    backgroundColor: '#007AFF',
    borderRadius: 12,
    padding: 20,
    marginTop: 8,
    shadowColor: '#0052cc',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
  },
  buttonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '500',
  },
  buttonDisabled: {
    backgroundColor: '#a0c4ff',
  },
  errorText: {
    fontSize: 14,
    fontWeight: '500',
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#ffe3e6',
  },
  backText: {
    color: '#007AFF',
    textAlign: 'center',
    marginTop: 20,
    fontSize: 14,
  },
  backButton: {
    backgroundColor: '#007AFF',
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
  },
  backButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '500',
  },
  backButtonDisabled: {
    backgroundColor: '#a0c4ff',
  }
}); 