import {useEffect} from "react";
import {useNavigation} from "expo-router";
import Game2048 from "@/components/game/2048";

export default function Game2048Display(){
    const navigation = useNavigation();
    useEffect(() => {
        navigation.setOptions({ title: '2048' });
    }, []);
    return(<Game2048/>);
}