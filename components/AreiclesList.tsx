import { useEffect, useState } from "react";
import { FlatList, StyleSheet, Text, TouchableOpacity, View, Image, ActivityIndicator, RefreshControl, Platform } from "react-native";
import { UserService } from "@/services/userService";
import { router } from "expo-router";
import { Article } from "@/types/information";
import { MaterialIcons } from '@expo/vector-icons';
import Animated, { FadeInUp } from 'react-native-reanimated';
import React from 'react';

const ArticleListItem = ({ item, index }: { item: Article; index: number }) => {
  return (
    <Animated.View
      entering={FadeInUp.delay(index * 100)}
    >
      <TouchableOpacity 
        style={styles.item}
        onPress={() => router.push(`/articles/${item.id}`)}
        activeOpacity={0.7}
      >
        <Image 
          source={{ uri: item.coverImage }} 
          style={styles.coverImage}
          defaultSource={require('@/assets/images/icon.png')}
        />
        <View style={styles.contentContainer}>
          <Text style={styles.title} numberOfLines={2}>{item.title}</Text>
          <Text style={styles.summary} numberOfLines={2}>{item.summary}</Text>
          
          <View style={styles.tagsContainer}>
            {item.tags.map((tag, idx) => (
              <View key={idx} style={styles.tag}>
                <Text style={styles.tagText}>{tag}</Text>
              </View>
            ))}
          </View>

          <View style={styles.metaContainer}>
            <Image 
              source={{ uri: item.authorAvatar }} 
              style={styles.authorAvatar}
            />
            <Text style={styles.author}>{item.author}</Text>
            <View style={styles.dot} />
            <MaterialIcons name="access-time" size={14} color="#999" />
            <Text style={styles.time}>{item.time}</Text>
            <View style={styles.dot} />
            <Text style={styles.readingTime}>{item.readingTime}</Text>
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

const renderItem = ({ item, index }: { item: Article; index: number }) => (
  <ArticleListItem item={item} index={index} />
);

const EmptyComponent = ({ loading }: { loading: boolean }) => (
  <View style={styles.emptyContainer}>
    {loading ? (
      <>
        <ActivityIndicator size="large" color="#0066cc" />
        <Text style={styles.emptyText}>加载中...</Text>
      </>
    ) : (
      <>
        <MaterialIcons name="article" size={48} color="#ccc" />
        <Text style={styles.emptyText}>暂无文章</Text>
        <Text style={styles.emptySubText}>下拉刷新试试看</Text>
      </>
    )}
  </View>
);

export default function ArticlesList() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadArticles = async () => {
    try {
      const data = await UserService.getArticles();
      setArticles(data);
    } catch (error) {
      console.error("加载文章失败:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadArticles();
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadArticles();
    setRefreshing(false);
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={articles}
        renderItem={renderItem}
        keyExtractor={item => item.id}
        ListEmptyComponent={<EmptyComponent loading={loading} />}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={["#0066cc"]}
            tintColor="#0066cc"
          />
        }
        contentContainerStyle={[
          styles.listContent,
          articles.length === 0 && styles.emptyListContent
        ]}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    width: '100%',
    marginHorizontal: 0,
  },
  listContent: {
    flexGrow: 1,
    padding: 16,
    paddingBottom: 32,
  },
  emptyListContent: {
    flex: 1,
  },
  item: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
    width: '100%',
    marginHorizontal: 0,

  },
  coverImage: {
    width: '100%',
    height: 160,
    borderRadius: 12,
    marginBottom: 12,
  },
  contentContainer: {
    padding: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 8,
    lineHeight: 22,
  },
  summary: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
    marginBottom: 8,
    lineHeight: 20,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  tag: {
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  tagText: {
    fontSize: 12,
    color: '#666',
  },
  metaContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  author: {
    fontSize: 13,
    color: '#666',
    marginLeft: 2,
  },
  time: {
    fontSize: 13,
    color: '#999',
    marginLeft: 2,
  },
  dot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: '#999',
    marginHorizontal: 6,
  },
  authorAvatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
    marginRight: 8,
  },
  readingTime: {
    fontSize: 13,
    color: '#999',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 48,
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    marginTop: 16,
  },
  emptySubText: {
    fontSize: 14,
    color: '#999',
    marginTop: 8,
  },
});