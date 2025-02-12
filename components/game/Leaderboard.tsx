import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Platform } from 'react-native';
import { Game2048Service } from '@/services/2048Service';
import { GameScore } from '@/types/game';
import { useAuth } from "@/components/useAuth";

const Leaderboard = () => {
  const user = useAuth();
  const [scores, setScores] = useState<GameScore[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadScores();
  }, []);

  const loadScores = async () => {
    try {
      setLoading(true);
      const highScores = await Game2048Service.getHighScores();
      // 对分数进行去重和排序，只保留每个用户的最高分
      const uniqueScores = highScores.reduce((acc, current) => {
        const existingScore = acc.find(score => score.username === current.username);
        if (!existingScore || existingScore.score < current.score) {
          // 如果用户不存在或当前分数更高，则更新
          const filtered = acc.filter(score => score.username !== current.username);
          return [...filtered, current];
        }
        return acc;
      }, [] as GameScore[]);

      // 按分数降序排序
      const sortedScores = uniqueScores.sort((a, b) => b.score - a.score);
      setScores(sortedScores);
    } catch (error) {
      console.error('加载排行榜失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const getUserRank = () => {
    if (!user?.username) return null;
    const userIndex = scores.findIndex(score => score.username === user.username);
    return userIndex !== -1 ? userIndex + 1 : null;
  };

  const userRank = getUserRank();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>排行榜</Text>
      {loading ? (
        <Text style={styles.loadingText}>加载中...</Text>
      ) : (
        <>
          {user?.username && userRank && (
            <View style={styles.userRankContainer}>
              <Text style={styles.userRankText}>
                你的排名: #{userRank}
              </Text>
            </View>
          )}
          <ScrollView style={styles.scrollView}>
            {scores.map((score, index) => (
              <View 
                key={score.id} 
                style={[
                  styles.scoreRow,
                  user?.username === score.username && styles.currentUserRow
                ]}
              >
                <Text style={styles.rank}>#{index + 1}</Text>
                <Text 
                  style={[
                    styles.username,
                    user?.username === score.username && styles.currentUserText
                  ]}
                >
                  {score.username}
                  {user?.username === score.username && ' (你)'}
                </Text>
                <Text style={styles.score}>{score.score}</Text>
              </View>
            ))}
            {scores.length === 0 && (
              <Text style={styles.emptyText}>暂无记录</Text>
            )}
          </ScrollView>
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#bbada0',
    borderRadius: 6,
    padding: 15,
    width: '100%',
    maxWidth: Platform.OS === 'web' ? 400 : '100%',
    marginTop: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#f9f6f2',
    textAlign: 'center',
    marginBottom: 10,
  },
  scrollView: {
    maxHeight: 200,
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(238, 228, 218, 0.5)',
    padding: 10,
    marginBottom: 5,
    borderRadius: 4,
  },
  currentUserRow: {
    backgroundColor: 'rgba(238, 228, 218, 0.8)',
    borderWidth: 1,
    borderColor: '#776e65',
  },
  rank: {
    width: 40,
    fontSize: 16,
    fontWeight: 'bold',
    color: '#776e65',
  },
  username: {
    flex: 1,
    fontSize: 16,
    color: '#776e65',
  },
  currentUserText: {
    fontWeight: 'bold',
  },
  score: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#776e65',
    minWidth: 80,
    textAlign: 'right',
  },
  loadingText: {
    textAlign: 'center',
    color: '#f9f6f2',
    padding: 20,
  },
  emptyText: {
    textAlign: 'center',
    color: '#776e65',
    padding: 20,
  },
  userRankContainer: {
    backgroundColor: 'rgba(238, 228, 218, 0.7)',
    padding: 10,
    borderRadius: 4,
    marginBottom: 10,
  },
  userRankText: {
    color: '#776e65',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});

export default Leaderboard; 