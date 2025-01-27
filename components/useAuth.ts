import { useEffect, useState } from "react";
import { usePathname } from "expo-router";
import { User } from "@/types/user";
import { UserService } from "@/services/userService";
import { Alert } from "react-native";

export function useAuth() {
    const pathname = usePathname(); // 当前路径
    const [user, setUser] = useState<User | null>(null);

    const checkAuth = async () => {
        try {
            const currentUser = await UserService.getCurrentUser();
            setUser(currentUser);
        } catch (error) {
            console.error("检查用户认证失败:", error);
            Alert.alert("错误", "无法检查用户认证状态");
        }
    };

    useEffect(() => {
        checkAuth();
    }, []);

    useEffect(() => {
        checkAuth();
    }, [pathname]);

    return user;
}