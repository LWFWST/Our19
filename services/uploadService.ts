import {API_BASE_URL, API_BASE_URL_ANDROID, getBaseUrl} from "@/CONST/api";
import { ImagePickerResult } from "expo-image-picker";
import {Platform} from "react-native";
import axios from "axios";


export class uploadService{
    static async uploadImage(imagePickerResult:ImagePickerResult):Promise<string | undefined>{
        if (!imagePickerResult.canceled){
        const base64Data = imagePickerResult.assets[0].base64;
        const response = await axios.post(
            `${getBaseUrl(Platform.OS === 'android')}/upload`,
            {
                image: `data:image/png;base64,${base64Data}`
            },
            {
                headers: {
                    'Content-Type': 'application/json',
                },
                timeout: 10000,
            }
        );
        return (response.data as any).path;
    }

    return undefined;

    }
}