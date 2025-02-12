import {Platform} from "react-native";
import {useEffect, useState} from "react";
import {SafeAreaView} from "react-native-safe-area-context";
import {createMaterialTopTabNavigator} from "@react-navigation/material-top-tabs";
import MessagesAlumniGetPublic from "@/components/messages/messages_alumni_get_public";
import MessagesAlumniGetExclusive from "@/components/messages/messages_alumni_get_exclusive";
import {useNavigation} from "expo-router";

const TopTab = createMaterialTopTabNavigator();

export default function MessagesAlumniGet(){
    const navigation = useNavigation();

    useEffect(() => {
        navigation.setOptions({
            title: '收到的同学录',
        });
    }, [navigation]);
    if (Platform.OS === "web"){
        const [activeTab, setActiveTab] = useState('public');
        return (
            <div style={{ flex: 1, backgroundColor: '#fff' }}>
                <div style={{
                    display: 'flex',
                    borderBottom: '1px solidrgb(195, 180, 180)',
                    marginBottom: 16
                }}>
                    <button
                        onClick={() => setActiveTab('public')}
                        style={{
                            padding: '12px 24px',
                            border: 'none',
                            background: 'none',
                            borderBottom: activeTab === 'public' ? '2px solid #007AFF' : 'none',
                            color: activeTab === 'public' ? '#007AFF' : '#8E8E93',
                            fontWeight: 'bold',
                            cursor: 'pointer'
                        }}
                    >
                        基本
                    </button>
                    <button
                        onClick={() => setActiveTab('exclusive')}
                        style={{
                            padding: '12px 24px',
                            border: 'none',
                            background: 'none',
                            borderBottom: activeTab === 'exclusive' ? '2px solid #007AFF' : 'none',
                            color: activeTab === 'exclusive' ? '#007AFF' : '#8E8E93',
                            fontWeight: 'bold',
                            cursor: 'pointer'
                        }}
                    >
                        专属
                    </button>
                </div>
                {activeTab === 'public' ? <MessagesAlumniGetPublic /> : <MessagesAlumniGetExclusive />}
            </div>
        );
    }else{
        return (
            <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }}>
                <TopTab.Navigator
                    screenOptions={{
                        tabBarActiveTintColor: "#007AFF",
                        tabBarInactiveTintColor: "#8E8E93",
                        tabBarIndicatorStyle: {
                            backgroundColor: "#007AFF",
                            height: Platform.OS === 'android' ? 2 : 3,
                        },
                        tabBarLabelStyle: {
                            fontSize: 14,
                            fontWeight: Platform.OS === 'android' ? '500' : 'bold',
                        },
                        tabBarStyle: {
                            backgroundColor: '#fff',
                            elevation: Platform.OS === 'android' ? 4 : 0,
                            shadowColor: Platform.OS === 'ios' ? '#000' : 'transparent',
                            shadowOffset: Platform.OS === 'ios' ? { width: 0, height: 2 } : undefined,
                            shadowOpacity: Platform.OS === 'ios' ? 0.1 : undefined,
                            shadowRadius: Platform.OS === 'ios' ? 2 : undefined,
                        },
                        tabBarPressColor: Platform.OS === 'ios' ? 'transparent' : '#e3e3e3',
                        swipeEnabled: Platform.OS !== 'android',
                        lazy: true,
                    }}
                >
                    <TopTab.Screen
                        name="Compose"
                        component={MessagesAlumniGetPublic}
                        options={{
                            tabBarLabel: '基本'
                        }}
                    />
                    <TopTab.Screen
                        name="My"
                        component={MessagesAlumniGetExclusive}
                        options={{
                            tabBarLabel: '专属'
                        }}
                    />
                </TopTab.Navigator>
            </SafeAreaView>
        );
    }
}