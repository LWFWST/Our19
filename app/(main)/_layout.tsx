import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { Slot } from 'expo-router';
import { View } from 'react-native';

export default function MainLayout() {
    return (
        <Tabs
            screenOptions={{
                tabBarActiveTintColor: "#007AFF",
                tabBarInactiveTintColor: "#8E8E93",
            }}>
            {/* 首页标签 */}
            <Tabs.Screen
                name="index"
                options={{
                    title: "首页",
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons name="home" size={size} color={color} />
                    ),
                }}
            />
            {/* 记录标签 */}
            <Tabs.Screen
                name="records"
                options={{
                    title: "记录",
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons name="document-text" size={size} color={color} />
                    ),
                }}
            />
            {/* 留言标签 */}
            <Tabs.Screen
                name="messages"
                options={{
                    title: "留言",
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons name="chatbubbles" size={size} color={color} />
                    ),
                    headerShown: false,
                }}
            />
            {/* 个人资料标签 */}
            <Tabs.Screen
                name="profile"
                options={{
                    title: "我的",
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons name="person" size={size} color={color} />
                    ),
                }}
            />
        </Tabs>
    );
}