import {useAuth} from "@/components/useAuth";
import RecordsPreview from "@/components/records_preview";
import RecordsMain from "@/components/records_main";

export default function Records() {
  const user = useAuth();
  if (!user){
    return <RecordsPreview />;
  }
  return <RecordsMain />;

}
