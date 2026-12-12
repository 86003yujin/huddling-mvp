import Link from "next/link";

// 열쇠가 틀린 주소로 들어왔을 때 (S1)
export default function HouseholdNotFound() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-4 p-6">
      <h1 className="text-2xl font-bold">찾을 수 없는 결산이에요</h1>
      <p className="text-sm text-gray-600">
        링크가 끝까지 복사됐는지 확인해 주세요.
      </p>
      <Link href="/" className="underline">
        새 결산 시작하기
      </Link>
    </main>
  );
}
