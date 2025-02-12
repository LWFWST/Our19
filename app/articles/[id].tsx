import React, { useEffect, useState } from 'react';
import {View, Text, ScrollView, Image, StyleSheet, ActivityIndicator, TouchableOpacity} from 'react-native';
import {useLocalSearchParams, useNavigation} from 'expo-router';
import { UserService } from '@/services/userService';
import { Article, ContentBlock } from '@/types/information';
import {Ionicons, MaterialIcons} from '@expo/vector-icons';
import SyntaxHighlighter from 'react-native-syntax-highlighter';
import { atomOneDark } from 'react-syntax-highlighter/dist/esm/styles/hljs';

const ArticleDetail = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const navigation = useNavigation();
  const [article, setArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (article) {
      navigation.setOptions({ title: article.title });
    } else {
      navigation.setOptions({ title: '文章详情' });
    }
  }, [article]);

  useEffect(() => {
    loadArticle();
  }, [id]);

  const loadArticle = async () => {
    if (id) {
      const data = await UserService.getArticleById(id);
      setArticle(data);
      setLoading(false);
    }
  };

  const renderContentBlock = (block: ContentBlock, index: number) => {
    switch (block.type) {
      case 'paragraph':
        return (
            <Text key={index} style={styles.paragraph}>
              {block.text}
            </Text>
        );
      case 'image':
        return (
            <View key={index} style={styles.imageContainer}>
              <Image
                  source={{ uri: block.url }}
                  style={styles.contentImage}
                  resizeMode="cover"
              />
              {block.caption && (
                  <Text style={styles.imageCaption}>{block.caption}</Text>
              )}
            </View>
        );
      case 'code':
        return (
            <View key={index} style={styles.codeContainer}>
              <SyntaxHighlighter
                  language={block.language || 'javascript'}
                  style={atomOneDark}
                  customStyle={styles.codeBlock}
                  fontSize={14}
                  highlighter="hljs"
              >
                {block.content || ''}
              </SyntaxHighlighter>
            </View>
        );
      default:
        return null;
    }
  };

  if (loading) {
    return (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#0066cc" />
        </View>
    );
  }

  if (!article) {
    return (
        <View style={styles.errorContainer}>
          <MaterialIcons name="error-outline" size={48} color="#666" />
          <Text style={styles.errorText}>文章不存在</Text>
        </View>
    );
  }

  return (
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <Image
            source={{ uri: article.coverImage }}
            style={styles.coverImage}
            resizeMode="cover"
        />

        <View style={styles.content}>
          <Text style={styles.title}>{article.title}</Text>

          <View style={styles.metaContainer}>
            <Image
                source={{ uri: article.authorAvatar }}
                style={styles.authorAvatar}
            />
            <Text style={styles.author}>{article.author}</Text>
            <View style={styles.dot} />
            <MaterialIcons name="access-time" size={14} color="#999" />
            <Text style={styles.time}>{article.time}</Text>
            <View style={styles.dot} />
            <Text style={styles.readingTime}>{article.readingTime}</Text>
          </View>

          <View style={styles.tagsContainer}>
            {article.tags.map((tag, index) => (
                <View key={index} style={styles.tag}>
                  <Text style={styles.tagText}>{tag}</Text>
                </View>
            ))}
          </View>

          <Text style={styles.summary}>{article.summary}</Text>

          <View style={styles.divider} />

          {article.content.map((block, index) => renderContentBlock(block, index))}
        </View>
      </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 16,
    color: '#666',
    marginTop: 16,
  },
  coverImage: {
    width: '100%',
    height: 240,
  },
  content: {
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 16,
    lineHeight: 32,
  },
  metaContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  authorAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: 8,
  },
  author: {
    fontSize: 14,
    color: '#666',
  },
  time: {
    fontSize: 14,
    color: '#999',
    marginLeft: 4,
  },
  readingTime: {
    fontSize: 14,
    color: '#999',
  },
  dot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: '#999',
    marginHorizontal: 8,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  tag: {
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  tagText: {
    fontSize: 13,
    color: '#666',
  },
  summary: {
    fontSize: 16,
    color: '#666',
    lineHeight: 24,
    marginBottom: 16,
  },
  divider: {
    height: 1,
    backgroundColor: '#f0f0f0',
    marginVertical: 16,
  },
  paragraph: {
    fontSize: 16,
    color: '#333',
    lineHeight: 26,
    marginBottom: 16,
  },
  imageContainer: {
    marginVertical: 16,
  },
  contentImage: {
    width: '100%',
    height: 200,
    borderRadius: 8,
  },
  imageCaption: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginTop: 8,
  },
  codeContainer: {
    marginVertical: 16,
    borderRadius: 8,
    overflow: 'hidden',
  },
  codeBlock: {
    margin: 0,
    padding: 16,
    backgroundColor: '#282c34',
  },
});

export default ArticleDetail;