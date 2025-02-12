import {StyleSheet, Text, TouchableOpacity, View} from "react-native";
import {router } from "expo-router";

export default function MessagesPreview() {
    return (
        <View style={styles.container}>
            <Text style={styles.text}>留言页面必须登录才能使用!</Text>
            <TouchableOpacity style={styles.loginButton} onPress={()=> router.replace('/login')}>
                <Text style={styles.login}>登录</Text>
            </TouchableOpacity>
        </View>
    );
}
const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: "center", // 垂直居中
        alignItems: "center",     // 水平居中
    },
    text:{
        fontSize:16,
        color:'#ff0000',
        textAlign: 'center',
    },
    login:{
        color: '#ffffff',
        textAlign: 'center',
        fontSize: 16,
    },
    loginButton: {
        backgroundColor: '#314e93',
        padding: 15,
        borderRadius: 6,
        alignItems: 'center',
    },
});