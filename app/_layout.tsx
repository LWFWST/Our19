import { useEffect, useState } from "react";
import {Slot, useSegments, useRouter, Stack, usePathname} from "expo-router";
import { UserService } from "@/services/userService";
import { ActivityIndicator, View, StyleSheet, Alert } from "react-native";
import { User } from "@/types/user"; // 确保导入 User 类型





export default function RootLayout() {
  const [loading, setLoading] = useState(true); // 是否正在检查用户状态
  const pathname = usePathname(); // 当前路径
  const [user, setUser] = useState<User | null>(null);
  // 在组件挂载时检查用户状态
  useEffect(() => {
    checkAuth();
  }, []);
  useEffect(() => {
    if (!loading) {
      checkAuth();
    }
  }, [pathname]);
  const checkAuth = async () => {
    try {
      const currentUser = await UserService.getCurrentUser();
      setUser(currentUser);
    } catch (error) {
      console.error("检查用户认证失败:", error);
      Alert.alert("错误", "无法检查用户认证状态");
    }
  };

  // 如果正在加载用户状态，显示加载指示器
  if (!loading) {
    return (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
        </View>
    );
  }

  return (
      <Stack>
        <Stack.Screen name="(main)" options={{ headerShown: false }} />
      </Stack>
  );
}

// 样式
const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});
