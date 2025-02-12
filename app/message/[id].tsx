import { UserService } from "@/services/userService";
import { Article, Message } from "@/types/information";
import { useLocalSearchParams, useNavigation } from "expo-router";
import { useState, useEffect, useRef } from "react";
import { ActivityIndicator, Text, ScrollView, View, TouchableOpacity, Alert, StyleSheet } from "react-native";
import { messageService } from "@/services/messageService";
import { useAuth } from "@/components/useAuth";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import ActionSheet from "react-native-actionsheet";

export default function MessageDetail(){
  const { id } = useLocalSearchParams();
  const navigation = useNavigation();
  const [message, setMessage] = useState<Message>();
  const [loading, setLoading] = useState(true);
  const auth = useAuth();
  const actionSheetRef = useRef<ActionSheet>(null);

  const handleDelete = async () => {
    try {
      if (message) {
        await messageService.deleteMessage(message.id);
        router.back();
      }
    } catch (error) {
      Alert.alert("错误", "删除失败，请重试");
    }
  };

  const showActionSheet = () => {
    actionSheetRef.current?.show();
  };

  useEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        message?.author === auth?.username && (
          <TouchableOpacity 
            onPress={showActionSheet}
            style={{ marginRight: 16 }}
          >
            <Ionicons name="trash-outline" size={24} color="#ff4444" />
          </TouchableOpacity>
        )
      )
    });
  }, [message, auth]);

  useEffect(() => {
    const loadMessage = async () => {
      try {
        if (typeof id === 'string') {
          const data = await messageService.getMessageById(id);
          if (data){
             setMessage(data);
          }
          console.log(message)
        }
      } catch (error) {
        console.error("加载信息失败:", error);
      } finally {
        setLoading(false);
      }
    };
    loadMessage();
  }, [id]);

  useEffect(() => {
    if (message) {
      navigation.setOptions({ title: message.title });
    } else {
      navigation.setOptions({ title: '信息详情' });
    }
  }, [message]);

  if (loading) {
    return <ActivityIndicator style={styles.loading} />;
  }

  if (!message) {
    console.log(id);
    return <Text style={styles.error}>信息加载失败</Text>;
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{message.title}</Text>
        <View style={styles.metaContainer}>
          <Text style={styles.author}>发件人：{message.author}</Text>
          <Text style={styles.time}>
            {new Date(message.time).toLocaleString()}
          </Text>
        </View>
      </View>

      <View style={styles.contentBox}>
        <Text style={styles.content}>{message.content}</Text>
      </View>

      <ActionSheet
        ref={actionSheetRef}
        title="确定要删除这条消息吗？"
        options={['删除', '取消']}
        cancelButtonIndex={1}
        destructiveButtonIndex={0}
        onPress={(index) => index === 0 && handleDelete()}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    padding: 20,
  },
  header: {
    marginBottom: 24,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 12,
  },
  metaContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  author: {
    fontSize: 14,
    color: '#2d8cf0',
    fontWeight: '500',
  },
  time: {
    fontSize: 13,
    color: '#6c757d',
  },
  contentBox: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  content: {
    fontSize: 16,
    lineHeight: 24,
    color: '#495057',
  },
  error: {
    flex: 1,
    textAlign: 'center',
    marginTop: 20,
    color: '#dc3545',
    fontSize: 16,
  },
  loading: {
    flex: 1,
    justifyContent: 'center',
  },
});