import { useEffect, useState } from "react";
import { User } from "@/types/user";
import { UserService } from "@/services/userService";

export function useAuth() {
    const [user, setUser] = useState<User | null>(null);

    useEffect(() => {
        const checkAuth = async () => {
            try {
                const currentUser = await UserService.getCurrentUser();
                setUser(currentUser);
            } catch (error) {
                console.error("检查用户认证失败:", error);
                setUser(null);
            }
        };

        // 立即检查一次
        checkAuth();

        // 每30秒刷新一次用户状态
        const interval = setInterval(checkAuth, 30000);

        return () => clearInterval(interval);
    }, []);

    return user;
}