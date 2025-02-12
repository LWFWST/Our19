import {
    ActivityIndicator,
    Alert,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
    ScrollView,
    Image,
    Platform,
} from "react-native";
import {useState, useEffect} from "react";
import {useAuth} from "@/components/useAuth";
import {messageService} from "@/services/messageService";
import idToName from "@/CONST/idToName";
import {useNavigation} from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import * as ImagePicker from 'expo-image-picker';
import { uploadService } from "@/services/uploadService";
import { Menu, Button } from 'react-native-paper';
import { getBaseUrl } from "@/CONST/api";

export default function MessagesAlumniCompose() {
    const navigation = useNavigation();

    useEffect(() => {
        navigation.setOptions({ 
            title: '编写同学录',
        });
    }, [navigation]);

    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");
    const [mateId, setMateId] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");
    const [feedback, setFeedback] = useState("");
    const auth = useAuth();
    const [name, setName] = useState("");
    const [birthday, setBirthday] = useState("");
    const [phone, setPhone] = useState("");
    const [qq, setQQ] = useState("");
    const [address, setAddress] = useState("");
    const [hobby, setHobby] = useState("");
    const [background, setBackground] = useState("");
    const [type ,setType] = useState("public");
    const [hasPublic, setHasPublic] = useState(false);

    useEffect(() => {
        const checkPublic = async () => {
            if (auth) {
                const has = await messageService.isOwnPublic(auth);
                setHasPublic(has);
                if (has) setType('exclusive');
            }
        };
        checkPublic();
    }, [auth]);

    const handleSubmit = async () => {
        // 验证所有必填字段
        const requiredFields = [
            { value: title.trim(), field: "标题" },
            { value: name.trim(), field: "姓名" },
            { value: mateId.trim(), field: "对方学号" },
            { value: content.trim(), field: "内容" },
            { value: birthday.trim(), field: "生日" },
            { value: phone.trim(), field: "电话" }
        ];

        if (type === "exclusive"){
            const missingField = requiredFields.find(f => !f.value);
            if (missingField) {
                setError(`请填写${missingField.field}`);
                return;
            }
        }
        else{
            const missingField = requiredFields.find(f => !f.value);
            if (missingField && missingField.field !== "对方学号") {
                setError(`请填写${missingField.field}`);
                return;
            }
        }
        setError(""); // 清除之前的错误
        setFeedback(""); // 清除之前的反馈

        if (title && content && auth) {
            setIsLoading(true);
            try {
                await messageService.createAlumni({
                    title: title.trim(),
                    content: content.trim(),
                    author: auth.username,
                    target: idToName(mateId.trim()),
                    time: new Date().toISOString(),
                    icon:"",
                    name: name.trim(),
                    birthday: birthday.trim(),
                    phone: phone.trim(),
                    qq: qq.trim(),
                    address: address.trim(),
                    hobby: hobby.trim(),
                    background: background,
                    type: type,
                });
                setFeedback("同学录发送成功");
                setTimeout(() => setFeedback(""), 3000); // 3秒后自动清除成功提示
                
                // 重置表单
                setTitle("");
                setContent("");
                setMateId("");
                setName("");
                setBirthday("");
                setPhone("");
                setQQ("");
                setAddress("");
                setHobby("");
            } catch (error) {
                setError("发送失败，请检查学号是否正确");
                setTimeout(() => setError(""), 5000); // 5秒后自动清除错误提示
            } finally {
                setIsLoading(false);
            }
        }
    };

    const pickImageAsync = async () => {
        try {
            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                allowsEditing: true,
                aspect: [9, 16],
                quality: 0.8,
                base64: true
            });

            if (result.canceled) return;

            setIsLoading(true);
            const path = await uploadService.uploadImage(result);
            console.log(path);
            if (path) {
                setBackground(getBaseUrl(Platform.OS === 'android') + path);
                Alert.alert('上传成功', '背景图片已设置');
            }
        } catch (error) {
            console.error('Upload error:', error);
            Alert.alert('上传失败，请检查网络连接后重试');
        } finally {
            setIsLoading(false);
        }
    };
    const [visible, setVisible] = useState(false);

    const openMenu = () => setVisible(v => !v);
    const closeMenu = () => setVisible(false);


    return (
        <ScrollView style={styles.container}>
            {/* 基本信息行 */}
            <View style={styles.row}>
                <View style={[styles.inputContainer, styles.halfWidth]}>
                    <Text style={styles.label}>姓名</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="请输入姓名"
                        value={name}
                        onChangeText={setName}
                    />
                </View>
                <View style={[styles.inputContainer, styles.halfWidth]}>
                    <Text style={styles.label}>对方学号</Text>
                    <TextInput
                        style={styles.input}
                        placeholder={type === "exclusive" ? "请输入学号" : "基本类型将展示给全班人"}
                        value={mateId}
                        onChangeText={setMateId}
                        keyboardType="numeric"
                        editable={type === "exclusive"}
                        aria-disabled={type === "public"}
                    />
                </View>
            </View>

            {/* 联系信息行 */}
            <View style={styles.row}>
                <View style={[styles.inputContainer, styles.halfWidth]}>
                    <Text style={styles.label}>生日</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="格式：YYYY-MM-DD"
                        value={birthday}
                        onChangeText={setBirthday}
                        keyboardType="numbers-and-punctuation"
                    />
                </View>
                <View style={[styles.inputContainer, styles.halfWidth]}>
                    <Text style={styles.label}>联系电话</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="请输入手机号"
                        value={phone}
                        onChangeText={setPhone}
                        keyboardType="phone-pad"
                    />
                </View>
            </View>

            {/* 社交信息行 */}
            <View style={styles.row}>
                <View style={[styles.inputContainer, styles.halfWidth]}>
                    <Text style={styles.label}>QQ号</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="请输入QQ号"
                        value={qq}
                        onChangeText={setQQ}
                        keyboardType="number-pad"
                    />
                </View>
                <View style={[styles.inputContainer, styles.halfWidth]}>
                    <Text style={styles.label}>地址</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="请输入居住地址"
                        value={address}
                        onChangeText={setAddress}
                    />
                </View>
            </View>

            {/* 其他信息 */}
            <View style={styles.inputContainer}>
                <Text style={styles.label}>兴趣爱好</Text>
                <TextInput
                    style={styles.input}
                    placeholder="请输入兴趣爱好"
                    value={hobby}
                    onChangeText={setHobby}
                />
            </View>
            <View style={styles.inputContainer}>
                <Text style={styles.label}>类型</Text>
                <Menu
                    visible={visible}
                    onDismiss={closeMenu}
                    anchor={
                        <Button 
                            mode="outlined" 
                            onPress={openMenu}
                            style={styles.menuButton}
                            contentStyle={styles.menuContent}
                            labelStyle={styles.menuLabel}
                        >
                            {type === 'public' ? '基本' : '专属'}
                        </Button>
                    }>
                    <Menu.Item
                        title="基本"
                        onPress={() => {
                            setType('public');
                            closeMenu();
                        }}
                        disabled={hasPublic}
                    />
                    <Menu.Item
                        title="专属"
                        onPress={() => {
                            if (!hasPublic){
                                console.log("推荐展示你的基本信息给全班同学，请选择基本选项\n基本选项只能有一条\n专属选项可以指定发送目标")
                                Alert.alert("推荐展示你的基本信息给全班同学，请选择基本选项\n基本选项只能有一条\n专属选项可以指定发送目标")
                            }
                            setType('exclusive');
                            closeMenu();
                        }}
                    />
                </Menu>
            </View>

            <View style={styles.inputContainer}>
                <Text style={styles.label}>标题</Text>
                <TextInput
                    style={styles.input}
                    placeholder="给同学录起个标题"
                    value={title}
                    onChangeText={setTitle}
                    maxLength={30}
                />
            </View>

            <View style={styles.inputContainer}>
                <Text style={styles.label}>留言内容</Text>
                <TextInput
                    style={[styles.input, styles.contentInput]}
                    placeholder="写下你想说的话..."
                    multiline
                    value={content}
                    onChangeText={setContent}
                    textAlignVertical="top"
                />
            </View>
            <View style={styles.inputContainer}>
                <Text style={styles.label}>背景图片</Text>
                <TouchableOpacity 
                    style={[styles.uploadContainer, background && styles.uploadSuccess]} 
                    onPress={pickImageAsync}>
                    {background ? (
                        <Image 
                            source={{ uri: background }} 
                            style={styles.previewImage}
                            resizeMode="cover"
                        />
                    ) : (
                        <View style={styles.uploadContent}>
                            <Ionicons name="image-outline" size={32} color="#007AFF" />
                            <Text style={styles.uploadText}>点击选择背景图</Text>
                            <Text style={styles.uploadHint}>推荐尺寸 9:16（1200×675）</Text>
                        </View>
                    )}
                </TouchableOpacity>
            </View>

            <TouchableOpacity
                style={[styles.submitButton, isLoading && styles.submitButtonDisabled]}
                onPress={handleSubmit}
                disabled={isLoading}
            >
                {isLoading ? (
                    <ActivityIndicator color="#ffffff" />
                ) : (
                    <Text style={styles.submitButtonText}>发送消息</Text>
                )}
            </TouchableOpacity>
            { error ? <Text style={styles.error}>{error}</Text> : null}
            { feedback ? <Text style={styles.feedback}>{feedback}</Text> : null}
        </ScrollView>
    );
}
const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 16,
        backgroundColor: '#f5f5f5'
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 16
    },
    halfWidth: {
        width: '48%'
    },
    inputContainer: {
        marginBottom: 16
    },
    label: {
        fontSize: 14,
        fontWeight: '500',
        color: '#333',
        marginBottom: 6
    },
    input: {
        backgroundColor: '#fff',
        borderRadius: 8,
        padding: 12,
        fontSize: 15,
        borderWidth: 1,
        borderColor: '#e0e0e0',
        minHeight: 44
    },
    contentInput: {
        height: 150,
        textAlignVertical: 'top'
    },
    submitButton: {
        backgroundColor: '#007AFF',
        borderRadius: 8,
        padding: 16,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 24
    },
    submitButtonDisabled: {
        opacity: 0.7
    },
    submitButtonText: {
        color: '#ffffff',
        fontSize: 16,
        fontWeight: '600'
    },
    error:{
        color:'#ff0000',
        fontSize: 16,
    },
    feedback:{
        color:'#007AFF',
        fontSize: 16,
    },
    dateInput: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#fff',
        borderRadius: 8,
        padding: 12,
        borderWidth: 1,
        borderColor: '#e0e0e0',
        minHeight: 44
    },
    dateText: {
        fontSize: 15,
        color: '#333',
    },
    placeholderText: {
        fontSize: 15,
        color: '#8e8e93',
    },
    uploadContainer: {
        height: 180,
        backgroundColor: '#f8f9fa',
        borderRadius: 12,
        borderWidth: 2,
        borderColor: '#e9ecef',
        overflow: 'hidden',
        justifyContent: 'center',
        alignItems: 'center',
    },
    uploadSuccess: {
        borderColor: '#007AFF',
        backgroundColor: '#e7f1ff',
    },
    uploadContent: {
        alignItems: 'center',
        padding: 16,
    },
    previewImage: {
        width: '100%',
        height: '100%',
    },
    uploadText: {
        color: '#007AFF',
        fontSize: 16,
        fontWeight: '500',
        marginTop: 8,
    },
    uploadHint: {
        color: '#868e96',
        fontSize: 12,
        marginTop: 4,
    },
    dropdown: {
        backgroundColor: '#fff',
        borderRadius: 8,
        padding: 12,
        borderWidth: 1,
        borderColor: '#e0e0e0',
        minHeight: 44
    },
    placeholderStyle: {
        fontSize: 15,
        color: '#8e8e93',
    },
    selectedTextStyle: {
        fontSize: 15,
        color: '#333',
    },
    menuButton: {
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#e0e0e0',
        borderRadius: 8,
        padding: 12,
    },
    menuContent: {
        padding: 12,
    },
    menuLabel: {
        fontSize: 15,
        color: '#333',
    },
    disabledButton: {
        backgroundColor: '#f5f5f5',
        borderColor: '#e0e0e0',
    },
    disabledText: {
        color: '#c0c0c0',
    },
});