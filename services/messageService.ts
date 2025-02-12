import {API_BASE_URL, API_BASE_URL_ANDROID, getBaseUrl} from "@/CONST/api";
import {Alumni, Message} from "@/types/information";
import axios from "axios";
import { User } from "@/types/user";
import { Platform } from "react-native";

export class messageService{
    
    static async getMessages(): Promise<Message[]> {
        try {
            const response = await axios.get<Message[]>(`${getBaseUrl(Platform.OS === 'android')}/messages`);
            return response.data;
        } catch (error) {
            return [];
        }
    }
    static async getAlumniByType(type: string): Promise<Alumni[] | null> {
        try {
            const response = await axios.get<Alumni[]>(`${getBaseUrl(Platform.OS === 'android')}/alumni/type/${type}`);
            return response.data;
        } catch (error) {
            return null;
        }
    }
    // 获取单篇文章
    static async getMessagesByTarget(target: string): Promise<Message[] | null> {
        try {
            const response = await axios.get<Message[]>(`${getBaseUrl(Platform.OS === 'android')}/messages/target/${target}`);
            return response.data;
        } catch (error) {
            return null;
        }
    }
    static async getMessagesAboutUser(user: User): Promise<Message[] | null> {
        try {
            const response = await axios.get<Message[]>(`${getBaseUrl(Platform.OS === 'android')}/messages/user/${user.username}`);
            return response.data;
        } catch (error) {
            return null;
        }
    }
    static async getMessagesByAuth(auth: User): Promise<Message[] | null> {
        try {
            const response = await axios.get<Message[]>(`${getBaseUrl(Platform.OS === 'android')}/messages/auth/${auth.username}`);
            return response.data;

        } catch (error) {
            return null;
        }
    }
    static async getMessageById(id:string): Promise<Message | null>{
        try {
            const response = await axios.get<Message>(`${getBaseUrl(Platform.OS === 'android')}/messages/id/${id}`);
            return response.data;
        } catch (error) {
            return null;
        }
    }
    static async createMessage(message: Omit<Message, 'id'>): Promise<void> {
        try {
          await axios.post(`${getBaseUrl(Platform.OS === 'android')}/messages`, message);
        } catch (error) {
          console.error("创建留言失败:", error);
        }
      }
      static async deleteMessage(messageID: string): Promise<void> {
        try {
          await axios.delete(`${getBaseUrl(Platform.OS === 'android')}/messages/${messageID}`);
        } catch (error) {
          console.error("删除留言失败:", error);
        }
      }
      static async getAlumniAboutUser(auth: User): Promise<Alumni[] | null> {
        try{
            const response = await axios.get<Alumni[]>(`${getBaseUrl(Platform.OS === 'android')}/alumni/user/${auth.username}`);
            return response.data;
        }catch (error){
            return null;
        }
      }
      static async getAlumniById(alumniId: string): Promise<Alumni | null>{
          try{
              const response = await axios.get<Alumni>(`${getBaseUrl(Platform.OS === 'android')}/alumni/id/${alumniId}`);
              return response.data;
          }catch (error){
              return null;
          }
      }
      static async createAlumni(alumni:Omit<Alumni, "id">):Promise<void>{
          try {
              await axios.post(`${getBaseUrl(Platform.OS === 'android')}/alumnis`, alumni);
          } catch (error) {
          }
      }
      static async getAlumniByAuth(auth: User): Promise<Alumni[] | null>{
        try{
            const response = await axios.get<Alumni[]>(`${getBaseUrl(Platform.OS === 'android')}/alumni/auth/${auth.username}`);
            return response.data;
        }catch (error){
            return null;
        }
      }
      static async getAlumniByTarget(target: User): Promise<Alumni[] | null>{
        try{
            const response = await axios.get<Alumni[]>(`${getBaseUrl(Platform.OS === 'android')}/alumni/target/${target.username}`);
            return response.data;

        }catch (error){
            return null;
        }
      }
      static async deleteAlumni(alumniId: string): Promise<void>{
        try{
            await axios.delete(`${getBaseUrl(Platform.OS === 'android')}/alumni/${alumniId}`);
        }catch (error){
            console.error("删除同学录失败:", error);
        }
      }
      static async isOwnPublic(user:User){
        const alumni = await this.getAlumniByAuth(user);
        return !!alumni?.find(a => a.type === "public");

      }
}