import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ScrollView } from 'react-native';
import { SokobanService, SokobanMap, SokobanScore } from '@/services/SokobanService';
import { useAuth } from '../useAuth';
import { User } from '@/types/user';

const CELL_SIZE = 40;

interface Position {
  x: number;
  y: number;
}

interface LevelScores {
  [key: string]: SokobanScore[];
}

export const Sokoban: React.FC = () => {
  const user = useAuth();
  const [maps, setMaps] = useState<SokobanMap[]>([]);
  const [currentMap, setCurrentMap] = useState<SokobanMap | null>(null);
  const [gameState, setGameState] = useState<string[][]>([]);
  const [playerPos, setPlayerPos] = useState<Position>({ x: 0, y: 0 });
  const [moves, setMoves] = useState(0);
  const [startTime, setStartTime] = useState<number>(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [scores, setScores] = useState<LevelScores>({});
  const [isGameComplete, setIsGameComplete] = useState(false);

  // 更新计时器
  useEffect(() => {
    if (!isGameComplete && startTime > 0) {
      const timer = setInterval(() => {
        setCurrentTime(Math.floor((Date.now() - startTime) / 1000));
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [startTime, isGameComplete]);

  // 加载地图和分数
  useEffect(() => {
    const loadMaps = async () => {
      try {
        const mapData = await SokobanService.getMaps();
        setMaps(mapData);
        if (mapData.length > 0) {
          selectMap(mapData[0]);
        }
      } catch (error) {
        Alert.alert('错误', '加载地图失败');
      }
    };

    const loadScores = async () => {
      try {
        const scoreData = await SokobanService.getScores();
        // 按关卡分组并只保留每个用户的最佳成绩
        const groupedScores: LevelScores = {};
        scoreData.forEach(score => {
          if (!groupedScores[score.levelId]) {
            groupedScores[score.levelId] = [];
          }
          const existingUserScore = groupedScores[score.levelId].find(
              s => s.username === score.username
          );
          if (!existingUserScore || (
              existingUserScore.moves > score.moves ||
              (existingUserScore.moves === score.moves && existingUserScore.time > score.time)
          )) {
            groupedScores[score.levelId] = [
              ...groupedScores[score.levelId].filter(s => s.username !== score.username),
              score
            ];
          }
        });
        // 对每个关卡的分数进行排序
        Object.keys(groupedScores).forEach(levelId => {
          groupedScores[levelId].sort((a, b) => {
            if (a.moves !== b.moves) return a.moves - b.moves;
            return a.time - b.time;
          });
        });
        setScores(groupedScores);
      } catch (error) {
        Alert.alert('错误', '加载分数失败');
      }
    };

    loadMaps();
    loadScores();
  }, []);

  // 选择地图
  const selectMap = useCallback((map: SokobanMap) => {
    setCurrentMap(map);
    setGameState(map.map.map(row => [...row]));
    // 找到玩家位置
    for (let y = 0; y < map.map.length; y++) {
      for (let x = 0; x < map.map[y].length; x++) {
        if (map.map[y][x] === '@') {
          setPlayerPos({ x, y });
          break;
        }
      }
    }
    setMoves(0);
    setStartTime(Date.now());
    setCurrentTime(0);
    setIsGameComplete(false);
  }, []);

  // 检查游戏是否完成
  const checkGameComplete = useCallback((state: string[][]) => {
    for (let y = 0; y < state.length; y++) {
      for (let x = 0; x < state[y].length; x++) {
        if (state[y][x] === '.' || state[y][x] === '+') {
          return false;
        }
      }
    }
    return true;
  }, []);

  // 处理移动
  const handleMove = useCallback((dx: number, dy: number) => {
    if (!currentMap || isGameComplete) return;

    const newState = gameState.map(row => [...row]);
    const newPos = { x: playerPos.x + dx, y: playerPos.y + dy };
    const nextPos = { x: playerPos.x + dx * 2, y: playerPos.y + dy * 2 };

    // 检查是否可以移动
    if (newState[newPos.y][newPos.x] === '#') return;

    if (newState[newPos.y][newPos.x] === '$' || newState[newPos.y][newPos.x] === '*') {
      if (newState[nextPos.y][nextPos.x] === '#' ||
          newState[nextPos.y][nextPos.x] === '$' ||
          newState[nextPos.y][nextPos.x] === '*') return;

      // 移动箱子
      newState[nextPos.y][nextPos.x] = newState[nextPos.y][nextPos.x] === '.' ? '*' : '$';
      newState[newPos.y][newPos.x] = newState[newPos.y][newPos.x] === '*' ? '.' : ' ';
    }

    // 移动玩家
    newState[playerPos.y][playerPos.x] = newState[playerPos.y][playerPos.x] === '+' ? '.' : ' ';
    newState[newPos.y][newPos.x] = newState[newPos.y][newPos.x] === '.' ? '+' : '@';

    setGameState(newState);
    setPlayerPos(newPos);
    setMoves(moves + 1);

    // 检查游戏是否完成
    const complete = checkGameComplete(newState);
    if (complete) {
      setIsGameComplete(true);
      const time = Math.floor((Date.now() - startTime) / 1000);
      handleGameComplete(time);
    }
  }, [currentMap, gameState, playerPos, moves, startTime, isGameComplete]);

  // 处理游戏完成
  const handleGameComplete = async (time: number) => {
    if (!user || !currentMap) return;

    try {
      await SokobanService.submitScore({
        username: user.username,
        levelId: currentMap.id,
        moves,
        time
      });

      // 刷新分数
      const newScores = await SokobanService.getScores();
      const groupedScores: LevelScores = {};
      newScores.forEach(score => {
        if (!groupedScores[score.levelId]) {
          groupedScores[score.levelId] = [];
        }
        const existingUserScore = groupedScores[score.levelId].find(
            s => s.username === score.username
        );
        if (!existingUserScore || (
            existingUserScore.moves > score.moves ||
            (existingUserScore.moves === score.moves && existingUserScore.time > score.time)
        )) {
          groupedScores[score.levelId] = [
            ...groupedScores[score.levelId].filter(s => s.username !== score.username),
            score
          ];
        }
      });
      Object.keys(groupedScores).forEach(levelId => {
        groupedScores[levelId].sort((a, b) => {
          if (a.moves !== b.moves) return a.moves - b.moves;
          return a.time - b.time;
        });
      });
      setScores(groupedScores);

      Alert.alert('恭喜', `你完成了关卡！\n步数：${moves}\n时间：${time}秒`);
    } catch (error) {
      Alert.alert('错误', '提交分数失败');
    }
  };

  // 渲染单个格子
  const renderCell = (cell: string) => {
    let backgroundColor = '#fff';
    let content = '';

    switch (cell) {
      case '#': // 墙
        backgroundColor = '#666';
        break;
      case '@': // 玩家
        backgroundColor = '#4CAF50';
        content = '😊';
        break;
      case '$': // 箱子
        backgroundColor = '#FFC107';
        content = '📦';
        break;
      case '.': // 目标点
        backgroundColor = '#E91E63';
        content = '⭕';
        break;
      case '*': // 箱子在目标点上
        backgroundColor = '#9C27B0';
        content = '✅';
        break;
      case '+': // 玩家在目标点上
        backgroundColor = '#2196F3';
        content = '😊';
        break;
    }

    return (
        <View style={[styles.cell, { backgroundColor }]}>
          <Text style={styles.cellText}>{content}</Text>
        </View>
    );
  };

  return (
      <ScrollView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>推箱子</Text>
          {currentMap && (
              <View>
                <Text style={styles.info}>
                  关卡：{currentMap.name} | 难度：{currentMap.difficulty}
                </Text>
                <Text style={styles.info}>
                  步数：{moves} | 时间：{currentTime}秒
                </Text>
              </View>
          )}
        </View>

        <View style={styles.mapSelector}>
          {maps.map(map => (
              <TouchableOpacity
                  key={map.id}
                  style={[
                    styles.mapButton,
                    currentMap?.id === map.id && styles.selectedMap
                  ]}
                  onPress={() => selectMap(map)}
              >
                <Text style={styles.mapButtonText}>{map.name}</Text>
              </TouchableOpacity>
          ))}
        </View>

        <View style={styles.gameBoard}>
          {gameState.map((row, y) => (
              <View key={y} style={styles.row}>
                {row.map((cell, x) => (
                    <View key={`${x}-${y}`}>
                      {renderCell(cell)}
                    </View>
                ))}
              </View>
          ))}
        </View>

        <View style={styles.controls}>
          <TouchableOpacity style={styles.button} onPress={() => handleMove(0, -1)}>
            <Text style={styles.buttonText}>↑</Text>
          </TouchableOpacity>
          <View style={styles.horizontalControls}>
            <TouchableOpacity style={styles.button} onPress={() => handleMove(-1, 0)}>
              <Text style={styles.buttonText}>←</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.button, styles.resetButton]} onPress={() => currentMap && selectMap(currentMap)}>
              <Text style={styles.buttonText}>↺</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.button} onPress={() => handleMove(1, 0)}>
              <Text style={styles.buttonText}>→</Text>
            </TouchableOpacity>
          </View>
          <TouchableOpacity style={styles.button} onPress={() => handleMove(0, 1)}>
            <Text style={styles.buttonText}>↓</Text>
          </TouchableOpacity>
        </View>

        {currentMap && (
            <View style={styles.scoreBoard}>
              <Text style={styles.scoreBoardTitle}>
                {currentMap.name} - 排行榜
              </Text>
              <ScrollView style={styles.scoreScrollView}>
                {scores[currentMap.id]?.map((score, index) => (
                    <Text key={score.id} style={[
                      styles.scoreText,
                      user?.username === score.username && styles.currentUserScore
                    ]}>
                      {index + 1}. {score.username} - {score.moves}步 - {score.time}秒
                    </Text>
                ))}
                {(!scores[currentMap.id] || scores[currentMap.id].length === 0) && (
                    <Text style={styles.noScoreText}>暂无记录</Text>
                )}
                <View style={styles.scoreBoardBottom} />
              </ScrollView>
            </View>
        )}
      </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  header: {
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  info: {
    fontSize: 16,
    color: '#666',
  },
  mapSelector: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 20,
  },
  mapButton: {
    padding: 10,
    margin: 5,
    backgroundColor: '#ddd',
    borderRadius: 5,
  },
  selectedMap: {
    backgroundColor: '#4CAF50',
  },
  mapButtonText: {
    color: '#000',
  },
  gameBoard: {
    alignItems: 'center',
    marginBottom: 20,
  },
  row: {
    flexDirection: 'row',
  },
  cell: {
    width: CELL_SIZE,
    height: CELL_SIZE,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ccc',
  },
  cellText: {
    fontSize: 20,
  },
  controls: {
    alignItems: 'center',
    marginBottom: 20,
  },
  horizontalControls: {
    flexDirection: 'row',
    justifyContent: 'center',
    width: '100%',
  },
  button: {
    width: 60,
    height: 60,
    backgroundColor: '#4CAF50',
    justifyContent: 'center',
    alignItems: 'center',
    margin: 5,
    borderRadius: 30,
  },
  buttonText: {
    fontSize: 24,
    color: '#fff',
  },
  scoreBoard: {
    padding: 10,
    backgroundColor: '#fff',
    borderRadius: 5,
    marginBottom: 20,
  },
  scoreBoardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  scoreScrollView: {
    maxHeight: 200,
  },
  scoreText: {
    fontSize: 14,
    marginBottom: 8,
    paddingHorizontal: 10,
  },
  resetButton: {
    backgroundColor: '#FF5722',
  },
  currentUserScore: {
    color: '#4CAF50',
    fontWeight: 'bold',
  },
  noScoreText: {
    textAlign: 'center',
    color: '#666',
    fontStyle: 'italic',
  },
  scoreBoardBottom: {
    height: 15,
  },
});
