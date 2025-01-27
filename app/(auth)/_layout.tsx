import { Ionicons } from "@expo/vector-icons";
import {Stack, Tabs} from "expo-router";
import { Slot } from "expo-router";
import { View } from "react-native";

export default function AuthLayout() {
    return (
        <Tabs
            screenOptions={{
                tabBarActiveTintColor: "#007AFF",    // 激活状态的颜色
                tabBarInactiveTintColor: "#8E8E93",  // 未激活状态的颜色
            }}
        >
            {/* 登录页面 */}
            <Tabs.Screen
                name="login"
                options={{
                    title: "登录",
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons name="log-in" size={size} color={color} />
                    ),
                    headerShown: false, // 隐藏顶部导航栏
                }}
            />
        </Tabs>
    );
}