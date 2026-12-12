"use client";

import { useState } from "react";

// 보이지 않는 입력 칸에 링크를 넣고 선택해서 복사하는 예전 방식
function copyWithSelection(text: string): boolean {
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.opacity = "0";
  document.body.appendChild(area);
  area.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }
  document.body.removeChild(area);
  return ok;
}

// 결산 링크 글자 + 복사 + 공유 버튼 (S1 만든 직후 화면)
export function LinkActions({ url }: { url: string }) {
  const [message, setMessage] = useState<string | null>(null);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setMessage("링크를 복사했어요.");
      return;
    } catch {
      // 카톡 같은 앱 안 브라우저는 위 방식을 막을 때가 있어서, 예전 방식으로 한 번 더 해 봐요.
    }
    if (copyWithSelection(url)) {
      setMessage("링크를 복사했어요.");
    } else {
      setMessage("복사하지 못했어요. 링크를 길게 눌러 직접 복사해 주세요.");
    }
  }

  async function share() {
    // 휴대폰처럼 공유 창이 있으면 공유 창(카톡 등)을, 없으면 복사를 해요.
    if (typeof navigator.share !== "function") {
      await copy();
      return;
    }
    try {
      await navigator.share({ title: "우리 집 결산", text: "우리 집 결산 링크예요", url });
    } catch {
      // 사용자가 공유 창을 닫은 경우는 그냥 넘어가요.
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <p
        data-testid="settlement-link"
        className="break-all rounded border bg-gray-50 p-3 font-mono text-sm text-gray-900"
      >
        {url}
      </p>
      <div className="flex gap-2">
        <button type="button" onClick={copy} className="flex-1 rounded border px-4 py-2">
          링크 복사
        </button>
        <button type="button" onClick={share} className="flex-1 rounded border px-4 py-2">
          공유
        </button>
      </div>
      {message && (
        <p role="status" className="text-sm text-green-700">
          {message}
        </p>
      )}
    </div>
  );
}
