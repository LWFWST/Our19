import {useEffect} from "react";
import {useNavigation} from "expo-router";
import {Sokoban} from "@/components/game/Sokoban";

export default function SokobanDisplay(){
    const navigation = useNavigation();
    useEffect(() => {
        navigation.setOptions({ title: '推箱子' });
    }, []);
    return(<Sokoban/>);
}