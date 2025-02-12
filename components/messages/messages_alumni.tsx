import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import {router} from "expo-router";
import {useEffect, useState} from "react";
import {Alumni} from "@/types/information";
import {useAuth} from "@/components/useAuth";
import {messageService} from "@/services/messageService";

export default function MessagesAlumni() {
    const [alumniLength, setAlumniLength] = useState<number>(0);
    const [sentAlumniLength, setSentAlumniLength] = useState<number>(0);
    const auth = useAuth();
    const loadAlumni = async () => {
        try {
            if (auth) {
                const data = await messageService.getAlumniByTarget(auth);
                const sentData = await messageService.getAlumniByAuth(auth);
                setAlumniLength(data?.length || 0);
                setSentAlumniLength(sentData?.length || 0);
            }
        } finally {
        }
    };
    useEffect(() => {
        if (auth) {
            loadAlumni();
        }
    }, [auth]);
    return (
        <View style={styles.container}>
            <TouchableOpacity 
                style={[styles.button, styles.composeButton]}
                onPress={() => router.push("/alumni/compose/compose")}
            >
                <Text style={styles.buttonText}>编写同学录</Text>
                <Text style={styles.subText}>留下美好校园回忆</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
                style={[styles.button, styles.receivedButton]}
                onPress={() => router.push("/alumni/get/get")}
            >
                <Text style={styles.buttonText}>收到的同学录</Text>
                <Text style={styles.subText}>查看同学祝福 ({alumniLength})</Text>
            </TouchableOpacity>
            <TouchableOpacity 
                style={[styles.button, styles.receivedButton]}
                onPress={() => router.push("/alumni/sent/sent")}
            >
                <Text style={styles.buttonText}>发送的同学录</Text>
                <Text style={styles.subText}>查看我发送的同学录({sentAlumniLength})</Text>
            </TouchableOpacity> 
        </View>

    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
        padding: 24,
        justifyContent: 'center',
    },
    button: {
        borderRadius: 16,
        padding: 24,
        marginVertical: 12,
        minHeight: 120,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 6,
        elevation: 3,
    },
    composeButton: {
        backgroundColor: '#007AFF',
    },
    receivedButton: {
        backgroundColor: '#34C759',
    },
    buttonText: {
        color: 'white',
        fontSize: 20,
        fontWeight: '600',
        marginBottom: 8,
    },
    subText: {
        color: 'rgba(255,255,255,0.9)',
        fontSize: 14,
    },
});