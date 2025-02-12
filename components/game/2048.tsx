import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  PanResponder,
  Platform,
  ViewStyle,
  TextStyle,
} from 'react-native';
import { Game2048Service } from '@/services/2048Service';
import { Game2048State } from '@/types/game';
import { MaterialIcons } from '@expo/vector-icons';
import { useAuth } from '@/components/useAuth';
import Leaderboard from './Leaderboard';

// 根据平台调整大小
const isWeb = Platform.OS === 'web';
const BOARD_SIZE = 4;
const windowWidth = Dimensions.get('window').width;
const CELL_SIZE = isWeb 
  ? Math.min((windowWidth - 40) / BOARD_SIZE, 80)
  : Math.min((windowWidth - 40) / BOARD_SIZE, windowWidth / 5);
const CELL_PADDING = 5;

// 网页端键盘控制
const ARROW_KEYS = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
} as const;

// 为 web 平台定义特殊样式
const webSpecificStyles = {
  container: Platform.OS === 'web' ? {
    maxWidth: 500,
    alignSelf: 'center' as const,
    width: '100%' as any,
  } : {},
  header: Platform.OS === 'web' ? {
    maxWidth: 400,
  } : {},
  board: Platform.OS === 'web' ? {
    maxWidth: 400,
  } : {},
  cell: Platform.OS === 'web' ? {
    padding: CELL_PADDING - 1,
  } : {},
  tile: Platform.OS === 'web' ? {
    borderRadius: 4,
  } : {},
  tileText: Platform.OS === 'web' ? {
    fontSize: CELL_SIZE * 0.4,
  } : {},
} as const;

// 添加 web 特定的样式
const webOnlyStyles = Platform.OS === 'web' ? StyleSheet.create({
  preventSelect: {
    userSelect: 'none',
  } as any,
  pointer: {
    cursor: 'pointer',
  } as any,
}) : undefined;

const Game2048 = () => {
  const user = useAuth();
  const [gameState, setGameState] = useState<Game2048State>({
    board: Array(BOARD_SIZE).fill(0).map(() => Array(BOARD_SIZE).fill(0)),
    score: 0,
    bestScore: 0,
    gameOver: false,
    won: false,
  });
  const [refreshLeaderboard, setRefreshLeaderboard] = useState(0);

  // 提交分数函数
  const submitScore = React.useCallback(async (score: number) => {
    if (user?.username) {
      try {
        await Game2048Service.submitScore(score, user.username);
        setRefreshLeaderboard(prev => prev + 1); // 触发排行榜刷新
      } catch (error) {
        console.error('提交分数失败:', error);
      }
    }
  }, [user?.username]);

  // 移动函数使用 useCallback 包装，确保引用稳定
  const move = React.useCallback((direction: 'up' | 'down' | 'left' | 'right') => {
    setGameState(currentState => {
      if (currentState.gameOver || currentState.won) return currentState;

      const board = currentState.board.map(row => [...row]);
      let score = currentState.score;
      let moved = false;
      let merged = Array(BOARD_SIZE).fill(0).map(() => Array(BOARD_SIZE).fill(false));

      const moveCell = (fromX: number, fromY: number, toX: number, toY: number) => {
        if (board[fromX][fromY] === 0) return false;
        if (board[toX][toY] === 0) {
          board[toX][toY] = board[fromX][fromY];
          board[fromX][fromY] = 0;
          return true;
        }
        if (board[toX][toY] === board[fromX][fromY] && !merged[toX][toY]) {
          board[toX][toY] *= 2;
          score += board[toX][toY];
          board[fromX][fromY] = 0;
          merged[toX][toY] = true;
          if (board[toX][toY] === 2048) {
            return { ...currentState, won: true };
          }
          return true;
        }
        return false;
      };

      switch (direction) {
        case 'up':
          for (let j = 0; j < BOARD_SIZE; j++) {
            for (let i = 1; i < BOARD_SIZE; i++) {
              for (let k = i; k > 0; k--) {
                if (moveCell(k, j, k - 1, j)) moved = true;
              }
            }
          }
          break;
        case 'down':
          for (let j = 0; j < BOARD_SIZE; j++) {
            for (let i = BOARD_SIZE - 2; i >= 0; i--) {
              for (let k = i; k < BOARD_SIZE - 1; k++) {
                if (moveCell(k, j, k + 1, j)) moved = true;
              }
            }
          }
          break;
        case 'left':
          for (let i = 0; i < BOARD_SIZE; i++) {
            for (let j = 1; j < BOARD_SIZE; j++) {
              for (let k = j; k > 0; k--) {
                if (moveCell(i, k, i, k - 1)) moved = true;
              }
            }
          }
          break;
        case 'right':
          for (let i = 0; i < BOARD_SIZE; i++) {
            for (let j = BOARD_SIZE - 2; j >= 0; j--) {
              for (let k = j; k < BOARD_SIZE - 1; k++) {
                if (moveCell(i, k, i, k + 1)) moved = true;
              }
            }
          }
          break;
      }

      if (!moved) return currentState;

      addNewTile(board);
      const newState = {
        ...currentState,
        board,
        score,
        bestScore: Math.max(score, currentState.bestScore),
      };

      if (isGameOver(board)) {
        newState.gameOver = true;
        submitScore(score);
      }

      return newState;
    });
  }, [submitScore]);

  // 网页端键盘控制
  const handleKeyDown = React.useCallback((event: KeyboardEvent) => {
    const direction = ARROW_KEYS[event.key as keyof typeof ARROW_KEYS];
    if (direction) {
      event.preventDefault(); // 防止页面滚动
      move(direction);
    }
  }, [move]);

  // 初始化游戏和键盘事件监听
  useEffect(() => {
    initGame();
    
    if (isWeb) {
      window.addEventListener('keydown', handleKeyDown);
      return () => {
        window.removeEventListener('keydown', handleKeyDown);
      };
    }
  }, [handleKeyDown]);

  useEffect(() => {
    if (user?.username) {
      loadBestScore();
    }
  }, [user]);

  const loadBestScore = async () => {
    if (user?.username) {
      const bestScore = await Game2048Service.getUserBestScore(user.username);
      setGameState(prev => ({ ...prev, bestScore }));
    }
  };

  const initGame = () => {
    const board = Array(BOARD_SIZE).fill(0).map(() => Array(BOARD_SIZE).fill(0));
    addNewTile(board);
    addNewTile(board);
    setGameState(prev => ({
      ...prev,
      board,
      score: 0,
      gameOver: false,
      won: false,
    }));
  };

  const addNewTile = (board: number[][]) => {
    const emptyCells = [];
    for (let i = 0; i < BOARD_SIZE; i++) {
      for (let j = 0; j < BOARD_SIZE; j++) {
        if (board[i][j] === 0) {
          emptyCells.push({ x: i, y: j });
        }
      }
    }
    if (emptyCells.length > 0) {
      const randomCell = emptyCells[Math.floor(Math.random() * emptyCells.length)];
      board[randomCell.x][randomCell.y] = Math.random() < 0.9 ? 2 : 4;
    }
  };

  const panResponder = React.useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderRelease: (e, gestureState) => {
      const { dx, dy } = gestureState;
      const absDx = Math.abs(dx);
      const absDy = Math.abs(dy);
      
      if (Math.max(absDx, absDy) > 50) {
        if (absDx > absDy) {
          if (dx > 0) {
            move('right');
          } else {
            move('left');
          }
        } else {
          if (dy > 0) {
            move('down');
          } else {
            move('up');
          }
        }
      }
    },
  }), [move]); // 依赖 move 函数

  const isGameOver = (board: number[][]) => {
    // 检查是否有空格
    for (let i = 0; i < BOARD_SIZE; i++) {
      for (let j = 0; j < BOARD_SIZE; j++) {
        if (board[i][j] === 0) return false;
      }
    }

    // 检查是否有相邻的相同数字
    for (let i = 0; i < BOARD_SIZE; i++) {
      for (let j = 0; j < BOARD_SIZE; j++) {
        if (
          (i < BOARD_SIZE - 1 && board[i][j] === board[i + 1][j]) ||
          (j < BOARD_SIZE - 1 && board[i][j] === board[i][j + 1])
        ) {
          return false;
        }
      }
    }

    return true;
  };

  const getCellStyle = (value: number) => {
    const backgroundColor = {
      0: '#cdc1b4',
      2: '#eee4da',
      4: '#ede0c8',
      8: '#f2b179',
      16: '#f59563',
      32: '#f67c5f',
      64: '#f65e3b',
      128: '#edcf72',
      256: '#edcc61',
      512: '#edc850',
      1024: '#edc53f',
      2048: '#edc22e',
    }[value] || '#3c3a32';

    const textColor = value <= 4 ? '#776e65' : '#f9f6f2';
    const fontSize = value < 100 ? 32 : value < 1000 ? 28 : 24;

    return {
      backgroundColor,
      color: textColor,
      fontSize,
    };
  };

  return (
    <View style={[
      styles.container,
      webSpecificStyles.container,
      webOnlyStyles?.preventSelect,
    ]}>
      <View style={[
        styles.gameContainer,
        webSpecificStyles.container,
      ]}>
        <View style={[
          styles.header,
          webSpecificStyles.header
        ]}>
          <View style={styles.scoreContainer}>
            <Text style={styles.scoreLabel}>分数</Text>
            <Text style={styles.scoreValue}>{gameState.score}</Text>
          </View>
          <View style={styles.scoreContainer}>
            <Text style={styles.scoreLabel}>最高分</Text>
            <Text style={styles.scoreValue}>{gameState.bestScore}</Text>
          </View>
        </View>

        <TouchableOpacity style={styles.newGameButton} onPress={initGame}>
          <MaterialIcons name="refresh" size={24} color="#f9f6f2" />
          <Text style={styles.newGameText}>新游戏</Text>
        </TouchableOpacity>

        <View 
          style={[
            styles.board,
            webSpecificStyles.board,
            webOnlyStyles?.pointer,
          ]} 
          {...panResponder.panHandlers}
        >
          {gameState.board.map((row, i) =>
            row.map((cell, j) => (
              <View
                key={`${i}-${j}`}
                style={[
                  styles.cell,
                  webSpecificStyles.cell
                ]}
              >
                <View
                  style={[
                    styles.tile,
                    getCellStyle(cell),
                    webSpecificStyles.tile
                  ]}
                >
                  <Text 
                    style={[
                      styles.tileText,
                      { color: getCellStyle(cell).color },
                      webSpecificStyles.tileText,
                      webOnlyStyles?.preventSelect,
                    ]}
                    selectable={false}
                  >
                    {cell || ''}
                  </Text>
                </View>
              </View>
            ))
          )}
        </View>

        {(gameState.gameOver || gameState.won) && (
          <View style={styles.overlay}>
            <Text style={styles.gameOverText}>
              {gameState.won ? '你赢了！' : '游戏结束'}
            </Text>
            <TouchableOpacity style={styles.newGameButton} onPress={initGame}>
              <Text style={styles.newGameText}>再来一局</Text>
            </TouchableOpacity>
          </View>
        )}

        {isWeb && (
          <View style={styles.instructions}>
            <Text style={styles.instructionText}>
              使用键盘方向键或鼠标拖动来移动方块
            </Text>
          </View>
        )}
      </View>

      <Leaderboard key={refreshLeaderboard} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#faf8ef',
    alignItems: 'center',
    padding: 20,
  },
  gameContainer: {
    width: '100%',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 20,
  },
  scoreContainer: {
    backgroundColor: '#bbada0',
    padding: 10,
    borderRadius: 6,
    minWidth: 80,
    alignItems: 'center',
  },
  scoreLabel: {
    color: '#eee4da',
    fontSize: 13,
  },
  scoreValue: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  board: {
    backgroundColor: '#bbada0',
    padding: CELL_PADDING,
    borderRadius: 6,
    flexDirection: 'row',
    flexWrap: 'wrap',
    width: CELL_SIZE * BOARD_SIZE + CELL_PADDING * 2,
    height: CELL_SIZE * BOARD_SIZE + CELL_PADDING * 2,
  },
  cell: {
    width: CELL_SIZE,
    height: CELL_SIZE,
    padding: CELL_PADDING,
  },
  tile: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 3,
  },
  tileText: {
    fontSize: Math.floor(CELL_SIZE * 0.35),
    fontWeight: 'bold',
  },
  newGameButton: {
    backgroundColor: '#8f7a66',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 6,
    marginBottom: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  newGameText: {
    color: '#f9f6f2',
    fontSize: 18,
    fontWeight: 'bold',
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(238, 228, 218, 0.73)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  gameOverText: {
    fontSize: 40,
    fontWeight: 'bold',
    color: '#776e65',
    marginBottom: 20,
  },
  instructions: {
    marginTop: 20,
    padding: 10,
    backgroundColor: '#eee4da',
    borderRadius: 6,
  },
  instructionText: {
    color: '#776e65',
    textAlign: 'center',
    fontSize: 14,
  },
});

export default Game2048;
