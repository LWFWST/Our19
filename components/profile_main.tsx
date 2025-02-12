import { UserService } from "@/services/userService";
import { router } from "expo-router";
import { StyleSheet, Text, TouchableOpacity, View, Image, Platform } from "react-native";
import { User } from "@/types/user";
import * as ImagePicker from 'expo-image-picker';
import { Alert } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { uploadService } from "@/services/uploadService";
import { getBaseUrl } from "@/CONST/api";

export default function ProfileMain({user}: {user: User}) {
    // 处理退出登录
    const handleLogout = async () => {
        try {
            await UserService.logout(user);
            router.replace('/login');
        } catch (error) {
            console.error('退出登录失败:', error);
            Alert.alert('错误', '退出登录失败，请重试');
        }
    };

    // 处理头像上传
    const handleAvatarUpload = async () => {
        try {
            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                allowsEditing: true,
                aspect: [1, 1],
                quality: 0.8,
                base64: true
            });

            if (result.canceled) return;

            const path = await uploadService.uploadImage(result);
            if (path) {
                await UserService.updateAvatar(user.username, getBaseUrl(Platform.OS === 'android') + path);
                // 直接刷新页面以显示新头像
                router.replace('/profile');
            }
        } catch (error) {
            console.error('上传头像失败:', error);
            Alert.alert('上传失败', '请检查网络连接后重试');
        }
    };

    return (
        <View style={styles.container}>
            {/* 用户信息区域 */}
            <View style={styles.userInfo}>
                <TouchableOpacity onPress={handleAvatarUpload}>
                    {user.avatar ? (
                        <Image 
                            source={{ uri: user.avatar }} 
                            style={styles.avatar}
                            //defaultSource={require('@/assets/default-avatar.png')}
                        />
                    ) : (
                        <View style={styles.avatarPlaceholder}>
                            <Ionicons name="person" size={32} color="#666" />
                        </View>
                    )}
                </TouchableOpacity>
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
        backgroundColor: '#f8f9fa',
    },
    userInfo: {
        alignItems: 'center',
        marginBottom: 30,
    },
    username: {
        fontSize: 18,
        color: '#333',
        fontWeight: '500',
    },
    logoutButton: {
        backgroundColor: '#FF3B30',
        padding: 15,
        borderRadius: 12,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    logoutText: {
        color: 'white',
        fontSize: 16,
        fontWeight: '600',
    },
    avatar: {
        width: 100,
        height: 100,
        borderRadius: 50,
        marginBottom: 15,
    },
    avatarPlaceholder: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: '#e1e1e1',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 15,
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
});