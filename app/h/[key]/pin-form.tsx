"use client";

import { useActionState } from "react";
import { submitPin, type PinState } from "./actions";

const initialState: PinState = { error: null };

// 비밀번호 입력 화면 (S1, D-17)
// mode "need_pin": 비밀번호 넣기 / "set_pin": 초기화된 집이라 새로 정하기
export function PinForm({
  linkKey,
  mode,
}: {
  linkKey: string;
  mode: "need_pin" | "set_pin";
}) {
  const [state, formAction, pending] = useActionState(
    submitPin.bind(null, linkKey),
    initialState,
  );
  const isNew = mode === "set_pin";

  return (
    <form action={formAction} className="flex flex-col gap-3">
      <h1 className="text-2xl font-bold">
        {isNew ? "새 비밀번호 정하기" : "우리 집 결산 비밀번호"}
      </h1>
      <p className="text-sm text-gray-600">
        {isNew
          ? "비밀번호가 초기화됐어요. 숫자 4자리로 새로 정해 주세요."
          : "이 결산을 열려면 숫자 4자리 비밀번호가 필요해요."}
      </p>
      <input
        name="pin"
        type="password"
        inputMode="numeric"
        autoComplete={isNew ? "new-password" : "current-password"}
        maxLength={4}
        placeholder="숫자 4자리"
        aria-label="비밀번호"
        className="rounded border px-3 py-2 text-base tracking-widest"
      />
      {state.error && (
        <p role="alert" className="text-sm text-red-600">
          {state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="rounded bg-black px-4 py-3 text-white disabled:opacity-50"
      >
        {pending ? "확인 중…" : isNew ? "정하고 열기" : "열기"}
      </button>
      {!isNew && (
        <p className="text-xs text-gray-500">
          비밀번호를 잊었으면 ○○로 연락 주세요.
        </p>
      )}
    </form>
  );
}
