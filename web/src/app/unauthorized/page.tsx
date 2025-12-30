import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function UnauthorizedPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-50 px-4 text-center">
      <p className="text-2xl font-semibold">권한이 없습니다.</p>
      <p className="text-muted-foreground">허용된 메뉴로 이동하거나 다른 계정으로 로그인해주세요.</p>
      <Button asChild>
        <Link href="/dashboard">대시보드로 이동</Link>
      </Button>
    </div>
  );
}
