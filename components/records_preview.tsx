import {StyleSheet, Text, View} from "react-native";

export default function RecordsPreview() {
    return (
        <View style={styles.container}>
            <Text>记录页面1</Text>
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