import axios from 'axios';
import { GameScore } from '@/types/game';
import { getBaseUrl } from '@/CONST/api';
import { Platform } from 'react-native';

export class Game2048Service {
  static async submitScore(score: number, username: string): Promise<GameScore> {
    try {
      const response = await axios.post<GameScore>(`${getBaseUrl(Platform.OS === 'android')}/game/2048/score`, {
        score,
        username,
        gameType: '2048',
        time: new Date().toISOString()
      });
      return response.data;
    } catch (error) {
      console.error('提交分数失败:', error);
      throw error;
    }
  }

  static async getHighScores(): Promise<GameScore[]> {
    try {
      const response = await axios.get<GameScore[]>(`${getBaseUrl(Platform.OS === 'android')}/game/2048/scores`);
      return response.data;
    } catch (error) {
      console.error('获取排行榜失败:', error);
      return [];
    }
  }

  static async getUserBestScore(username: string): Promise<number> {
    try {
      const response = await axios.get<GameScore[]>(
        `${getBaseUrl(Platform.OS === 'android')}/game/2048/scores/${username}`
      );
      const scores = response.data;
      return scores.length > 0 ? Math.max(...scores.map(s => s.score)) : 0;
    } catch (error) {
      console.error('获取用户最高分失败:', error);
      return 0;
    }
  }
}
