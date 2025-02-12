import {useLocalSearchParams, useNavigation, router} from "expo-router";
import {useEffect, useState, useRef, useCallback} from "react";
import {Alumni} from "@/types/information";
import {messageService} from "@/services/messageService";
import {Image, ScrollView, StyleSheet, Text, View, TouchableOpacity, ActivityIndicator, Alert} from "react-native";
import { useAuth } from "@/components/useAuth";
import { Ionicons } from '@expo/vector-icons';
import ActionSheet from 'react-native-actionsheet'
import React from "react";

export default function AlumniDetail() {
  const { id } = useLocalSearchParams();
  const navigation = useNavigation();
  const [alumni, setAlumni] = useState<Alumni | null>(null);
  const [loading, setLoading] = useState(true);
  const auth = useAuth();
  const actionSheetRef = useRef<ActionSheet>(null);
  const loadAlumni = async () => {
    try {
      setLoading(true);
      if (typeof id === 'string') {
        const data = await messageService.getAlumniById(id);
        setAlumni(data || null);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAlumni();
  }, [id]);
  const handleDelete = useCallback(() => {
    actionSheetRef.current?.show();
  }, []);

  const handleActionSheetPress = (index: number) => {
    if (index === 0) {
      confirmDelete();
    }
  };

  const confirmDelete = async () => {
    try {
      if (alumni) {
        await messageService.deleteAlumni(alumni.id);
        router.back();
      }
    } catch (error) {
      Alert.alert("错误", "删除失败，请重试");
    }
  };

    useEffect(() => {
      navigation.setOptions({
            title: '同学录',
            headerRight: () => (
                alumni?.author === auth?.username && (
                    <TouchableOpacity
                        onPress={handleDelete}
                        style={styles.headerButton}
                    >
                        <Ionicons name="trash-outline" size={24} color="#ff4444" />
                    </TouchableOpacity>
                )
            )
        });
        return () => navigation.setOptions({ headerRight: undefined });
    }, [alumni, navigation, auth]);

  if (loading) {
    return <ActivityIndicator style={styles.loading} />;
  }

    if (!alumni) {
        return (
            <View style={styles.errorContainer}>
                <Ionicons name="sad-outline" size={48} color="#ff4444" />
                <Text style={styles.errorText}>内容加载失败</Text>
                <TouchableOpacity
                    style={styles.retryButton}
                    onPress={loadAlumni}
                >
                    <Text style={styles.retryText}>重新加载</Text>
                </TouchableOpacity>
            </View>
        );
    }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* 背景图片 */}
      {alumni.background && (
        <Image 
          source={{ uri: alumni.background }}
          style={styles.backgroundImage}
          blurRadius={6}
        />
      )}

      {/* 内容卡片 */}
      <View style={styles.contentCard}>
        {/* 标题和时间 */}
        <View style={styles.header}>
          <Text style={styles.title}>{alumni.title}</Text>
          <Text style={styles.time}>
            {new Date(alumni.time).toLocaleDateString()}
          </Text>
        </View>

        {/* 基本信息 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>基本信息</Text>
          <InfoRow label="姓名" value={alumni.name} />
          <InfoRow label="生日" value={alumni.birthday} />
          <InfoRow label="类型" value={alumni.type === 'public' ? '公开' : '专属'} />
        </View>

        {/* 联系方式 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>联系方式</Text>
          <InfoRow label="电话" value={alumni.phone} />
          <InfoRow label="QQ" value={alumni.qq} />
          <InfoRow label="地址" value={alumni.address} />
        </View>

        {/* 兴趣爱好 */}
        {alumni.hobby && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>兴趣爱好</Text>
            <Text style={styles.hobbyText}>{alumni.hobby}</Text>
          </View>
        )}

        {/* 留言内容 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>留言内容</Text>
          <Text style={styles.contentText}>{alumni.content}</Text>
        </View>
      </View>
      <ActionSheet
          ref={actionSheetRef}
          options={['删除', '取消']}
          cancelButtonIndex={1}
          destructiveButtonIndex={0}
          onPress={handleActionSheetPress}
          tintColor="#1a1a1a"
      />
    </ScrollView>
  );
}

const InfoRow = ({ label, value }: { label: string; value: string }) => (
  <View style={styles.infoRow}>
    <Text style={styles.label}>{label}</Text>
    <Text style={styles.value}>{value || '未填写'}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    position: 'relative',
    minHeight: '100%',
  },
  backgroundImage: {
    position: 'absolute',
    top: -50,
    left: -50,
    right: -50,
    bottom: -50,
    opacity: 0.6,
    zIndex: 0,
    transform: [{ scale: 1.2 }],
  },
  contentCard: {
    backgroundColor: 'rgba(255,255,255,0.75)',
    margin: 8,
    padding: 16,
    shadowOpacity: 0.15,
    shadowRadius: 24,
  },
  header: {
    marginBottom: 16,
    paddingBottom: 12,
  },
  title: {
    fontSize: 22,
  },
  time: {
    fontSize: 13,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#007AFF',
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#eee',
  },
  label: {
    fontSize: 15,
    color: '#666',
    marginRight: 4,
    fontWeight: '500',
  },
  value: {
    fontSize: 15,
    color: '#1a1a1a',
    flexShrink: 1,
    includeFontPadding: false,
  },
  hobbyText: {
    fontSize: 15,
    lineHeight: 22,
    color: '#444',
  },
  contentText: {
    fontSize: 16,
    lineHeight: 24,
    color: '#333',
    marginTop: 8,
  },
  loading: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
  },
  error: {
    flex: 1,
    textAlign: 'center',
    marginTop: 20,
    color: 'red',
    fontSize: 16,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
},
errorText: {
    fontSize: 18,
    color: '#ff4444',
    marginVertical: 16,
},
retryButton: {
    backgroundColor: '#2d8cf0',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
},
retryText: {
    color: 'white',
    fontSize: 16,
},
headerButton: {
    marginRight: 16,
    padding: 8,
},
});
