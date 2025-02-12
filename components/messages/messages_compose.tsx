import { StyleSheet, View, TextInput, TouchableOpacity, Text, ActivityIndicator, Alert, FlatList } from "react-native";
import { useState, useEffect } from "react";
import { messageService } from "@/services/messageService";
import { useAuth } from "@/components/useAuth";
import idToName from "@/CONST/idToName";
import { Message } from "@/types/information";
import { useRouter } from "expo-router";


export default function MessagesCompose() {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [mateId, setMateId] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [sentMessages, setSentMessages] = useState<Message[]>([]);
  const auth = useAuth();
  const router = useRouter();

  const handleSubmit = async () => {
    if (!title.trim() || !mateId.trim() || !content.trim()) {
      setError("请输入完整信息")
      return;
    }

    setError(""); // 清除之前的错误
    setFeedback(""); // 清除之前的反馈

    if (title && content && auth) {
      setIsLoading(true);
      try {
        await messageService.createMessage({
          title: title.trim(),
          content: content.trim(),
          author: auth.username,
          target: idToName(mateId.trim()),
          time: new Date().toISOString()
        });
        setFeedback("消息发送成功");
        setTimeout(() => setFeedback(""), 3000); // 3秒后自动清除成功提示
        
        // 重置表单
        setTitle("");
        setContent("");
        setMateId("");
        
        await loadSentMessages();
      } catch (error) {
        setError("发送失败，请检查学号是否正确");
        setTimeout(() => setError(""), 5000); // 5秒后自动清除错误提示
      } finally {
        setIsLoading(false);
      }
    }
  };

  const loadSentMessages = async () => {
    if (auth) {
      const data = await messageService.getMessagesByAuth(auth);
      setSentMessages(data || []);
    }
  };

  useEffect(() => {
    if (auth) {
      loadSentMessages();
    }
  }, [auth]);

  return (
    <View style={styles.container}>
      <View style={styles.inputContainer}>
        <Text style={styles.label}>标题</Text>
        <TextInput
          style={styles.input}
          placeholder="请输入标题..."
          value={title}
          onChangeText={setTitle}
          maxLength={50}
        />
      </View>

      <View style={styles.inputContainer}>
        <Text style={styles.label}>对方学号</Text>
        <TextInput
          style={styles.input}
          placeholder="请输入对方学号..."
          value={mateId}
          onChangeText={setMateId}
          keyboardType="numeric"
        />
      </View>

      <View style={styles.inputContainer}>
        <Text style={styles.label}>内容</Text>
        <TextInput
          style={[styles.input, styles.contentInput]}
          placeholder="请输入消息内容..."
          multiline
          value={content}
          onChangeText={setContent}
          textAlignVertical="top"
        />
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

      <View style={styles.sentMessagesContainer}>
        <Text style={styles.sectionTitle}>已发送的消息</Text>
        <FlatList
          data={sentMessages}
          renderItem={({ item }) => (
            <TouchableOpacity 
              style={styles.messageItem}
              onPress={() => router.push(`/message/${item.id}`)}
            >
              <Text style={styles.messageTitle}>{item.title}</Text>
              <Text style={styles.messageContent}>{item.content}</Text>
              <Text style={styles.messageTime}>
                {new Date(item.time).toLocaleString()}
              </Text>
            </TouchableOpacity>
          )}
          keyExtractor={item => item.id}
          ListEmptyComponent={
            <Text style={styles.emptyText}>暂无已发送的消息</Text>
          }
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f5f5f5'
  },
  inputContainer: {
    marginBottom: 16
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 8
  },
  input: {
    backgroundColor: '#ffffff',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#e0e0e0'
  },
  contentInput: {
    height: 200,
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
  sentMessagesContainer: {
    marginTop: 24,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    paddingTop: 16
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 12
  },
  messageItem: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12
  },
  messageTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333'
  },
  messageContent: {
    fontSize: 14,
    color: '#666',
    marginVertical: 8
  },
  messageTime: {
    fontSize: 12,
    color: '#999'
  },
  emptyText: {
    color: '#8e8e93',
    textAlign: 'center',
    marginVertical: 16
  }
});