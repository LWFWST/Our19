import {StyleSheet, Text, TouchableOpacity, View} from "react-native";
import {router} from "expo-router";

export default function ProfilePreview() {
    return (
        <View style={styles.container}>
            {/* 用户信息区域 */}
            <View style={styles.userInfo}>
                <Text style={styles.username}>你还没登录！</Text>
            </View>
            {/* 退出登录按钮 */}
            <TouchableOpacity style={styles.logoutButton} onPress={()=>router.replace('/login')}>
                <Text style={styles.logoutText}>登录</Text>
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