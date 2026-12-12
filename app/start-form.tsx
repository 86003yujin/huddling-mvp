"use client";

import { useActionState } from "react";
import { startSettlement, type StartState } from "./actions";

const initialState: StartState = { error: null };

export function StartForm() {
  const [state, formAction, pending] = useActionState(
    startSettlement,
    initialState,
  );

  return (
    <form action={formAction} className="flex flex-col gap-3">
      <label className="flex flex-col gap-1 text-sm">
        정리하는 사람 이름
        <input
          name="person1"
          placeholder="나"
          className="rounded border px-3 py-2 text-base"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        함께 쓰는 사람 이름
        <input
          name="person2"
          placeholder="배우자"
          className="rounded border px-3 py-2 text-base"
        />
      </label>
      <p className="text-xs text-gray-500">
        비워 두면 &quot;나&quot;, &quot;배우자&quot;로 시작해요. 20자까지.
      </p>
      <label className="flex flex-col gap-1 text-sm">
        결산 비밀번호 (숫자 4자리)
        <input
          name="pin"
          type="password"
          inputMode="numeric"
          autoComplete="new-password"
          maxLength={4}
          placeholder="예: 숫자 4자리"
          className="rounded border px-3 py-2 text-base tracking-widest"
        />
      </label>
      <p className="text-xs text-gray-500">
        링크가 새어 나가도 이 비밀번호를 모르면 열 수 없어요. 함께 쓰는 사람에게는
        따로 알려 주세요.
      </p>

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
        {pending ? "만드는 중…" : "결산 시작하기"}
      </button>
    </form>
  );
}
