import { useEffect, useState } from "react";
import {Slot, useSegments, useRouter, Stack, usePathname} from "expo-router";
import { ActivityIndicator, View, StyleSheet } from "react-native";       
import { Provider as PaperProvider } from 'react-native-paper';


export default function RootLayout() {
  const [loading, setLoading] = useState(true); // 是否正在检查用户状态
  // 在组件挂载时检查用户状态
  useEffect(() => {
    setTimeout(() => {
      setLoading(false);
    }, 500);
  }, []);
  

  // 如果正在加载用户状态，显示加载指示器
  if (loading) {
    return (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
        </View>
    );
  }
  return (
    <PaperProvider>
      <Stack>
        <Stack.Screen name="(main)" options={{ headerShown: false }} />
        <Stack.Screen name="(auth)" options={{headerShown:false}} />
      </Stack>
    </PaperProvider>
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
