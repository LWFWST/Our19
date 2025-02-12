import {useAuth} from "@/components/useAuth";
import MessagesMain from "@/components/messages/messages_main";
import MessagesPreview from "@/components/messages/messages_preview";
export default function Messages() {
  const user = useAuth();
  if (!user){
    return <MessagesPreview />;
  }
  return <MessagesMain />;
}

