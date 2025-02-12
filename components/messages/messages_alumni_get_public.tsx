import { FlatList, StyleSheet, Text, View, Image, TouchableOpacity, Dimensions } from "react-native";
import {router, useNavigation} from "expo-router";
import {Alumni} from "@/types/information";
import { MaterialIcons } from '@expo/vector-icons';
import {useEffect, useState} from "react";
import {useAuth} from "@/components/useAuth";
import {messageService} from "@/services/messageService";


const { width } = Dimensions.get('window');
const CARD_GAP = 16;
const CARD_WIDTH = (width - CARD_GAP * 3) / 2;

const AlumniCard = ({ item }: { item: Alumni }) => {
    const auth = useAuth();
    const isUserAlumni = auth && item.author === auth.username;

    return (
        <TouchableOpacity
            style={styles.card}
            onPress={() => router.push(`/alumni/${item.id}`)}
            activeOpacity={0.9}
        >
            <Image
                source={{ uri: item.icon }}
                style={styles.image}
                resizeMode="cover"
            />
            <View style={styles.content}>
                <Text style={styles.title} numberOfLines={2}>{item.title}</Text>
                <View style={styles.metaContainer}>
                    <MaterialIcons name="person" size={14} color="#666" />
                    <Text style={styles.author}>{item.author}</Text>
                    <View style={styles.dot} />
                    <MaterialIcons name="access-time" size={14} color="#999" />
                    <Text style={styles.time}>{item.time}</Text>
                </View>
                {isUserAlumni && (
                    <View style={styles.userTag}>
                        <Text style={styles.userTagText}>我的</Text>
                    </View>
                )}
            </View>
        </TouchableOpacity>
    );
};

export default function MessagesAlumniGetPublic() {

    // 这里需要替换为实际的数据源
    const [alumni, setAlumni] = useState<Alumni[] | null>([]);
    const auth = useAuth();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const loadAlumni = async () => {
        try {
            setLoading(true);
            if (auth) {
                const data = await messageService.getAlumniByType("public");
                setAlumni(data);
                if (!data?.length) setError('暂无收到的同学录');
            }
        } catch (e) {
            setError('加载失败，请重试');
        } finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        if (auth) {
            loadAlumni();
        }
    }, [auth]);

    return (
        <FlatList
            data={alumni}
            renderItem={({ item }) => <AlumniCard item={item} />}
            keyExtractor={item => item.id}
            numColumns={2}
            contentContainerStyle={styles.container}
            columnWrapperStyle={{ gap: CARD_GAP }}
            showsVerticalScrollIndicator={false}
        />
    );
}

const styles = StyleSheet.create({
    container: {
        padding: CARD_GAP,
        paddingBottom: 32,
    },
    card: {
        width: CARD_WIDTH,
        backgroundColor: '#fff',
        borderRadius: 16,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 6,
        elevation: 3,
    },
    image: {
        width: '100%',
        height: CARD_WIDTH,
        backgroundColor: '#f5f5f5',
    },
    content: {
        padding: 12,
    },
    title: {
        fontSize: 15,
        fontWeight: '600',
        color: '#1a1a1a',
        marginBottom: 8,
        lineHeight: 20,
    },
    metaContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 4,
    },
    author: {
        fontSize: 12,
        color: '#666',
    },
    time: {
        fontSize: 12,
        color: '#999',
    },
    dot: {
        width: 3,
        height: 3,
        borderRadius: 1.5,
        backgroundColor: '#999',
    },
    userTag: {
        position: 'absolute',
        top: 8,
        right: 8,
        backgroundColor: '#007AFF',
        borderRadius: 4,
        paddingHorizontal: 6,
        paddingVertical: 2,
    },
    userTagText: {
        color: '#fff',
        fontSize: 10,
        fontWeight: 'bold',
    },
});
