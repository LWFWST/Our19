import {StyleSheet, Text, View, FlatList, TouchableOpacity, RefreshControl, ActivityIndicator, Alert} from "react-native";
import { messageService } from "@/services/messageService";
import { useEffect, useState } from "react";
import { Message } from "@/types/information";
import {useAuth} from "@/components/useAuth";
import React from "react";
import ActionSheet from 'react-native-actionsheet'
import { router } from "expo-router";

const MessageItem = React.memo(({ item, onDelete, actionSheetRef }: { 
  item: Message, 
  onDelete: (id: string) => void,
  actionSheetRef: React.RefObject<ActionSheet>
}) => {
  const auth = useAuth();
  
  const handleDeletePress = () => {
    onDelete(item.id);
    actionSheetRef.current?.show();
  };

  return (
    <TouchableOpacity style={styles.item} onPress={() => router.push(`/message/${item.id}`)}>
      <View style={styles.messageHeader}>
        <Text style={styles.title} numberOfLines={1}>{item.title}</Text>
        <Text style={styles.time}>{new Date(item.time).toLocaleDateString()}</Text>
      </View>
      <Text style={styles.author}>来自: {item.author}</Text>
      <Text style={styles.content} selectable={true}>{item.content}</Text>
      {/*{item.author === auth?.username && (
        <TouchableOpacity onPress={handleDeletePress}>
          <Text style={styles.deleteButton}>删除</Text>
        </TouchableOpacity>
      )}*/}
    </TouchableOpacity>
  );
});

export default function MessagesMy() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isEmpty, setEmpty] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isLoading, setLoading] = useState(true);
  const auth = useAuth();
  const actionSheetRef = React.useRef<ActionSheet>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const loadMessages = async () => {
    try {
      setLoading(true);
      if (auth) {
        const data = await messageService.getMessagesAboutUser(auth);
        setMessages(data || []);
        setEmpty(!data?.length);
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleActionSheetSelection = (index: number) => {
    if (index === 0 && selectedId) {
      deleteMessage(selectedId);
    }
    setSelectedId(null);
  };

  const deleteMessage = async (messageID: string) => {
    try {
      await messageService.deleteMessage(messageID);
      await loadMessages();
    } catch (error) {
      console.error('删除失败:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadMessages();
    setRefreshing(false);
  };

  useEffect(() => {
    if (auth) {
      loadMessages();
    }
  }, [auth]);

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  if (!isEmpty) {
    return (
      <View style={styles.container}>
        <ActionSheet
          ref={actionSheetRef}
          title="确定要删除这条消息吗？"
          options={['确认删除', '取消']}
          cancelButtonIndex={1}
          destructiveButtonIndex={0}
          onPress={handleActionSheetSelection}
          theme="ios"
        />
        <FlatList
          data={messages}
          renderItem={({item}) => (
            <MessageItem 
              item={item} 
              onDelete={(id) => setSelectedId(id)}
              actionSheetRef={actionSheetRef}
            />
          )}
          keyExtractor={item => item.id}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={["#007AFF"]}
              tintColor="#007AFF"
            />
          }
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          contentContainerStyle={styles.listContent}
        />
      </View>
    );
  }

  return (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyText}>暂无消息</Text>
      <TouchableOpacity
        style={styles.refreshButton}
        onPress={onRefresh}
      >
        <Text style={styles.refreshButtonText}>点击刷新</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5'
  },
  listContent: {
    padding: 12
  },
  item: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  messageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1a1a1a',
    flex: 1
  },
  time: {
    fontSize: 12,
    color: '#8e8e93'
  },
  author: {
    fontSize: 14,
    color: '#007AFF',
    marginBottom: 8
  },
  content: {
    fontSize: 16,
    color: '#333333',
    lineHeight: 22
  },
  separator: {
    height: 12
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    padding: 20
  },
  emptyText: {
    fontSize: 18,
    color: '#8e8e93',
    marginBottom: 16
  },
  refreshButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8
  },
  refreshButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600'
  },
  deleteButton: {
    color: '#FF0000',
    fontSize: 16,
    fontWeight: '600'
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5'
  }
});