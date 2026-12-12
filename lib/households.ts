import "server-only";

import { randomBytes } from "node:crypto";
import { getSupabaseServer } from "./supabase-server";

// 서버 안에서만 쓰는 모양이에요. pin_hash 등은 화면(브라우저)으로 넘기지 않아요.
export type Household = {
  id: string;
  link_key: string;
  person1_name: string;
  person2_name: string;
  pin_hash: string | null;
  pin_failed_count: number;
  pin_locked_until: string | null;
};

export const NAME_MAX_LENGTH = 20;
export const DEFAULT_PERSON1_NAME = "나";
export const DEFAULT_PERSON2_NAME = "배우자";

const COLUMNS =
  "id, link_key, person1_name, person2_name, pin_hash, pin_failed_count, pin_locked_until";

// 열쇠 모양: 32바이트 무작위 값을 base64url로 바꾼 43글자 (D-01)
const LINK_KEY_PATTERN = /^[A-Za-z0-9_-]{43}$/;

function makeLinkKey(): string {
  return randomBytes(32).toString("base64url");
}

/**
 * 결산 링크 열쇠로 집을 찾아요. 열쇠 모양이 틀리거나 집이 없으면 null.
 * 화면에서는 이 함수 대신 lib/access.ts의 getHouseholdAccess를 써요(비밀번호 확인 포함).
 */
export async function getHouseholdByKey(
  linkKey: string,
): Promise<Household | null> {
  if (!LINK_KEY_PATTERN.test(linkKey)) return null;

  const { data, error } = await getSupabaseServer()
    .from("households")
    .select(COLUMNS)
    .eq("link_key", linkKey)
    .maybeSingle();

  if (error) throw new Error(`집을 불러오지 못했어요: ${error.message}`);
  return data;
}

/** 새 집을 만들고 저장해요. 열쇠가 겹치면 새로 만들어 다시 시도해요. */
export async function createHousehold(input: {
  person1Name: string;
  person2Name: string;
  pinHash: string;
}): Promise<Household> {
  const supabase = getSupabaseServer();

  for (let attempt = 0; attempt < 3; attempt++) {
    const { data, error } = await supabase
      .from("households")
      .insert({
        link_key: makeLinkKey(),
        person1_name: input.person1Name,
        person2_name: input.person2Name,
        pin_hash: input.pinHash,
      })
      .select(COLUMNS)
      .single();

    if (!error) return data;
    // 23505 = 겹치는 값(unique) 오류. 열쇠가 겹쳤을 때만 다시 시도해요.
    if (error.code !== "23505") {
      throw new Error(`집을 만들지 못했어요: ${error.message}`);
    }
  }
  throw new Error("집을 만들지 못했어요: 열쇠가 계속 겹쳐요.");
}

/** 비밀번호 칸(해시·틀린 횟수·잠금)만 고쳐요. */
export async function updateHouseholdPin(
  householdId: string,
  fields: Partial<
    Pick<Household, "pin_hash" | "pin_failed_count" | "pin_locked_until">
  >,
): Promise<void> {
  const { error } = await getSupabaseServer()
    .from("households")
    .update(fields)
    .eq("id", householdId);
  if (error) throw new Error(`비밀번호 정보를 저장하지 못했어요: ${error.message}`);
}
