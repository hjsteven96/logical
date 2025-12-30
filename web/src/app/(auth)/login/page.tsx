"use client";

import { useActionState } from "react";

import { loginAction, type LoginState } from "./actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const initialState: LoginState = {};

export default function LoginPage() {
  const [state, formAction, pending] = useActionState(loginAction, initialState);

  return (
    <div className="flex min-h-[calc(100vh-80px)] items-center justify-center px-4 py-12">
      <Card className="w-full max-w-xl shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl font-semibold">Logical Backoffice</CardTitle>
          <CardDescription>역할별 계정으로 로그인해 업무를 시작하세요.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6">
          <form action={formAction} className="grid gap-4">
            <input type="hidden" name="redirectTo" value="/dashboard" />
            <div className="grid gap-2">
              <Label htmlFor="email">이메일</Label>
              <Input id="email" name="email" type="email" placeholder="super@logical.com" required autoComplete="email" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="password">비밀번호</Label>
              <Input id="password" name="password" type="password" placeholder="••••••••" required autoComplete="current-password" />
            </div>
            {state?.error && (
              <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">{state.error}</p>
            )}
            <Button type="submit" className="h-11" disabled={pending}>
              {pending ? "확인 중..." : "로그인"}
            </Button>
          </form>
          <div className="rounded-lg border bg-slate-50 p-4 text-sm leading-relaxed text-slate-600">
            <p className="font-semibold text-slate-900">데모 계정</p>
            <ul className="mt-2 space-y-1">
              <li>슈퍼 어드민: <span className="font-mono">super@logical.com / logical123!</span></li>
              <li>상담: <span className="font-mono">staff@logical.com / logical123!</span></li>
              <li>선생(오프라인): <span className="font-mono">offline@logical.com / teacher123!</span></li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
