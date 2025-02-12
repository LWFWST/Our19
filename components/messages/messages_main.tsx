import { Platform } from 'react-native';
import {useState} from "react";
import MessagesCompose from "@/components/messages/messages_compose";
import MessagesMy from "@/components/messages/messages_my";
import MessagesAlumni from "@/components/messages/messages_alumni";
import {createMaterialTopTabNavigator} from "@react-navigation/material-top-tabs";
import {SafeAreaView} from "react-native-safe-area-context";
const TopTab = createMaterialTopTabNavigator();

export default function MessagesMain() {
    if (Platform.OS === 'web') {
        const [activeTab, setActiveTab] = useState('compose');
        return (
            <div style={{ flex: 1, backgroundColor: '#fff' }}>
                <div style={{
                    display: 'flex',
                    borderBottom: '1px solidrgb(195, 180, 180)',
                    marginBottom: 16
                }}>
                    <button
                        onClick={() => setActiveTab('compose')}
                        style={{
                            padding: '12px 24px',
                            border: 'none',
                            background: 'none',
                            borderBottom: activeTab === 'compose' ? '2px solid #007AFF' : 'none',
                            color: activeTab === 'compose' ? '#007AFF' : '#8E8E93',
                            fontWeight: 'bold',
                            cursor: 'pointer'
                        }}
                    >
                        发布消息
                    </button>
                    <button
                        onClick={() => setActiveTab('my')}
                        style={{
                            padding: '12px 24px',
                            border: 'none',
                            background: 'none',
                            borderBottom: activeTab === 'my' ? '2px solid #007AFF' : 'none',
                            color: activeTab === 'my' ? '#007AFF' : '#8E8E93',
                            fontWeight: 'bold',
                            cursor: 'pointer'
                        }}
                    >
                        我的消息
                    </button>
                    <button
                        onClick={() => setActiveTab('alumni')}
                        style={{
                            padding: '12px 24px',
                            border: 'none',
                            background: 'none',
                            borderBottom: activeTab === 'alumni' ? '2px solid #007AFF' : 'none',
                            color: activeTab === 'alumni' ? '#007AFF' : '#8E8E93',
                            fontWeight: 'bold',
                            cursor: 'pointer'
                        }}
                    >
                        同学录
                    </button>
                </div>
                {activeTab === 'compose' ? <MessagesCompose /> : activeTab === 'my' ? <MessagesMy /> : <MessagesAlumni />}
            </div>
        );
    }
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
                    component={MessagesCompose}
                    options={{
                        tabBarLabel: '发布消息'
                    }}
                />
                <TopTab.Screen
                    name="My"
                    component={MessagesMy}
                    options={{
                        tabBarLabel: '我的消息'
                    }}
                />
                <TopTab.Screen
                    name="Alumni"
                    component={MessagesAlumni}
                    options={{
                        tabBarLabel: '同学录'
                    }}
                />
            </TopTab.Navigator>
        </SafeAreaView>
    );
} 