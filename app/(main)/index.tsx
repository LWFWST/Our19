import React from 'react';
import {useAuth} from "@/components/useAuth";
import IndexMain from "@/components/index_main";
import IndexPreview from "@/components/index_preview";
// 首页组件
export default function Index() {
  const user = useAuth();

  if (!user) {
    return <IndexPreview />;
  }
  return (
      <IndexMain user={user} />
  );
}
