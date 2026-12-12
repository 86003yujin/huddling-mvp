import "server-only";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// 서버에서만 쓰는 Supabase 연결이에요. (decisions.md D-03)
// - 비밀 키(SUPABASE_SECRET_KEY)는 .env.local과 Vercel 환경 변수에만 있어요.
// - "server-only" 덕분에 이 파일을 브라우저 코드에서 불러오면 빌드가 실패해요.
let client: SupabaseClient | null = null;

export function getSupabaseServer(): SupabaseClient {
  if (client) return client;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;

  if (!url || !secretKey) {
    throw new Error(
      "Supabase 설정이 없어요. .env.local에 NEXT_PUBLIC_SUPABASE_URL과 SUPABASE_SECRET_KEY를 넣어 주세요.",
    );
  }

  client = createClient(url, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return client;
}
