import {Text, View, StyleSheet} from "react-native";

export default function IndexPreview() {
    return (
        <View style={styles.container}>
            <Text>首页内容1</Text>
        </View>
    );
}
// 样式定义
const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: "center", // 垂直居中
        alignItems: "center",     // 水平居中
    }
});