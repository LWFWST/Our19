import { StyleSheet, Text, View, TouchableOpacity, Image } from "react-native";
import { User } from "@/types/user";
import ArticlesList from "@/components/AreiclesList";
import { Link, router } from "expo-router";

export default function index_main({user}: { user: User }) {
    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.welcomeText}>欢迎, {user.username}</Text>
            </View>
            
            <View style={styles.gamesContainer}>
                <TouchableOpacity 
                    style={styles.gameCard}
                    onPress={() => router.push("/2048/2048")}
                >
                    <View style={styles.gameIconContainer}>
                        <Text style={styles.gameIcon}>🎮</Text>
                    </View>
                    <Text style={styles.gameTitle}>2048</Text>
                    <Text style={styles.gameDescription}>经典数字游戏</Text>
                </TouchableOpacity>

                <TouchableOpacity 
                    style={styles.gameCard}
                    onPress={() => router.push("/Sokoban/Sokoban")}
                >
                    <View style={styles.gameIconContainer}>
                        <Text style={styles.gameIcon}>📦</Text>
                    </View>
                    <Text style={styles.gameTitle}>推箱子</Text>
                    <Text style={styles.gameDescription}>益智解谜游戏</Text>
                </TouchableOpacity>
            </View>

            <View style={styles.articlesContainer}>
                <Text style={styles.sectionTitle}>最新文章</Text>
                <ArticlesList />
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
        padding: 16,
    },
    header: {
        marginBottom: 24,
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#e0e0e0',
    },
    welcomeText: {
        fontSize: 24,
        fontWeight: '600',
        color: '#333',
    },
    gamesContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 24,
    },
    gameCard: {
        backgroundColor: '#ffffff',
        borderRadius: 16,
        padding: 16,
        width: '48%',
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    gameIconContainer: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: '#f0f0f0',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12,
    },
    gameIcon: {
        fontSize: 24,
    },
    gameTitle: {
        fontSize: 18,
        fontWeight: '600',
        marginBottom: 4,
        color: '#333',
    },
    gameDescription: {
        fontSize: 14,
        color: '#666',
    },
    articlesContainer: {
        flex: 1,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: '600',
        marginBottom: 16,
        color: '#333',
    },
});