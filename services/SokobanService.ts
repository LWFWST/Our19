import axios from 'axios';
import { Platform } from 'react-native';
import { getBaseUrl } from '@/CONST/api';

export interface SokobanMap {
  id: string;
  name: string;
  map: string[][];
  difficulty: string;
}

export interface SokobanScore {
  id: string;
  username: string;
  levelId: string;
  moves: number;
  time: number;
  gameType: 'sokoban';
}

export class SokobanService {
  private static baseUrl = getBaseUrl(Platform.OS === 'android');

  // 获取所有地图
  static async getMaps(): Promise<SokobanMap[]> {
    const response = await axios.get(`${this.baseUrl}/game/sokoban/maps`);
    return response.data as SokobanMap[];
  }

  // 获取特定关卡地图
  static async getMap(mapId: string): Promise<SokobanMap> {
    const response = await axios.get(`${this.baseUrl}/game/sokoban/maps/${mapId}`);
    return response.data as SokobanMap;
  }

  // 提交分数
  static async submitScore(score: Omit<SokobanScore, 'id' | 'gameType'>): Promise<SokobanScore> {
    const response = await axios.post(`${this.baseUrl}/game/sokoban/score`, score);
    return response.data as SokobanScore;
  }

  // 获取所有分数
  static async getScores(): Promise<SokobanScore[]> {
    const response = await axios.get(`${this.baseUrl}/game/sokoban/scores`);
    return response.data as SokobanScore[];
  }

  // 获取用户分数
  static async getUserScores(username: string): Promise<SokobanScore[]> {
    const response = await axios.get(`${this.baseUrl}/game/sokoban/scores/${username}`);
    return response.data as SokobanScore[];
  }
}
