import Link from "next/link";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getHouseholdAccess } from "@/lib/access";
import { LinkActions } from "../link-actions";
import { PinForm } from "../pin-form";

// S1 만든 직후 화면 (/h/{link_key}/welcome)
export default function WelcomePage({ params }: PageProps<"/h/[key]/welcome">) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-6 p-6">
      <Suspense fallback={<p>불러오는 중…</p>}>
        <Welcome params={params} />
      </Suspense>
    </main>
  );
}

async function Welcome({ params }: Pick<PageProps<"/h/[key]/welcome">, "params">) {
  const { key } = await params;
  const access = await getHouseholdAccess(key);
  if (access.status === "not_found") notFound();
  if (access.status !== "ok") {
    return <PinForm linkKey={key} mode={access.status} />;
  }
  const { household } = access;

  const path = `/h/${household.link_key}`;
  // 지금 열려 있는 주소(로컬 또는 Vercel)를 앞에 붙여 전체 링크를 만들어요.
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto =
    h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  const url = `${proto}://${host}${path}`;

  return (
    <>
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold">결산을 만들었어요</h1>
        <p className="text-sm">
          <strong>이 링크가 열쇠예요.</strong> 잃어버리면 다시 찾을 수 없어요.
          카톡 &quot;나와의 채팅&quot;에 보내 두고, {household.person2_name}에게도
          보내 주세요.
        </p>
        <p className="text-sm">
          <strong>비밀번호는 링크와 따로</strong> 알려 주세요. 링크만으로는 열리지
          않아요.
        </p>
      </div>

      <LinkActions url={url} />

      <Link
        href={path}
        className="rounded bg-black px-4 py-3 text-center text-white"
      >
        결산 화면으로 가기
      </Link>
    </>
  );
}
