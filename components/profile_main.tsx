import {UserService} from "@/services/userService";
import {router} from "expo-router";
import {StyleSheet, Text, TouchableOpacity, View} from "react-native";
import {User} from "@/types/user";

export default function ProfileMain({user}: {user: User}) {
    // 处理退出登录
    const handleLogout = async () => {
        await UserService.logout();
        router.replace('/login');
    };
    return (
        <View style={styles.container}>
            {/* 用户信息区域 */}
            <View style={styles.userInfo}>
                <Text style={styles.username}>@{user.username}</Text>
            </View>
            {/* 退出登录按钮 */}
            <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
                <Text style={styles.logoutText}>退出登录</Text>
            </TouchableOpacity>
        </View>
    );
}
const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
    },
    userInfo: {
        alignItems: 'center',
        marginBottom: 30,
    },
    name: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 5,
    },
    username: {
        fontSize: 16,
        color: '#666',
    },
    logoutButton: {
        backgroundColor: '#FF3B30',
        padding: 15,
        borderRadius: 6,
        alignItems: 'center',
    },
    logoutText: {
        color: 'white',
        fontSize: 16,
    },
});