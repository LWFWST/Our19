import {useAuth} from "@/components/useAuth";
import ProfileMain from "@/components/profile_main";
import ProfilePreview from "@/components/profile_preview";

// 个人资料页面组件
export default function Profile() {
    const user = useAuth();
  if (!user) {
      return <ProfilePreview />;
  }
  return <ProfileMain user={user} />;
}
