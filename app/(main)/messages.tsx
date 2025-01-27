import {useAuth} from "@/components/useAuth";
import MessagesMain from "@/components/messages_main";
import MessagesPreview from "@/components/messages_preview";
export default function Messages() {
  const user = useAuth();
  if (!user){
    return <MessagesPreview />;
  }
  return <MessagesMain />;
}

