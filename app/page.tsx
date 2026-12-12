import { StartForm } from "./start-form";

// S1 첫 화면 (/)
export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-6 p-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold">부부 월말 결산</h1>
        <p className="text-sm text-gray-600">
          두 사람의 카드 결제 대금과 통장 고정 지출을 더해 &quot;이번 달 우리 집에서
          빠져나가는 돈&quot;을 한 장으로 봐요.
        </p>
      </div>

      <StartForm />

      <p className="text-xs text-gray-500">
        우리 집 결산을 지우고 싶으면 ○○로 연락 주세요.
      </p>
    </main>
  );
}
