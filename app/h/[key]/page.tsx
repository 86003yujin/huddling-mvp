import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getHouseholdAccess } from "@/lib/access";
import { PinForm } from "./pin-form";

// 결산 화면 (/h/{link_key})
// S1에서는 "링크 + 비밀번호로 같은 집이 열린다"만 확인해요.
// 카드·고정 지출·총액은 S2~S6에서 채워요.
export default function HouseholdPage({ params }: PageProps<"/h/[key]">) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-6 p-6">
      <Suspense fallback={<p>불러오는 중…</p>}>
        <Household params={params} />
      </Suspense>
    </main>
  );
}

async function Household({ params }: Pick<PageProps<"/h/[key]">, "params">) {
  const { key } = await params;
  const access = await getHouseholdAccess(key);
  if (access.status === "not_found") notFound();
  if (access.status !== "ok") {
    return <PinForm linkKey={key} mode={access.status} />;
  }
  const { household } = access;

  return (
    <>
      <h1 className="text-2xl font-bold">우리 집 결산</h1>
      <ul className="flex flex-col gap-1 text-base">
        <li>
          정리하는 사람: <strong>{household.person1_name}</strong>
        </li>
        <li>
          함께 쓰는 사람: <strong>{household.person2_name}</strong>
        </li>
      </ul>
      <p className="text-sm text-gray-500">
        카드 결제 대금 넣기와 결산 한 장은 다음 단계에서 만들어요.
      </p>
    </>
  );
}
