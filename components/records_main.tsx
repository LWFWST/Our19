import {StyleSheet, Text, View} from "react-native";

export default function RecordsMain() {
    return (
        <View style={styles.container}>
            <Text>记录页面</Text>
        </View>
    );
}
const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: "center", // 垂直居中
        alignItems: "center",     // 水平居中
    }
});