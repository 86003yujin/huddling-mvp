import "server-only";

import { cookies } from "next/headers";
import { getHouseholdByKey, type Household } from "./households";
import {
  isValidAccess,
  PIN_COOKIE_MAX_AGE,
  PIN_COOKIE_NAME,
  signAccess,
} from "./pin";

export type HouseholdAccess =
  | { status: "not_found" }
  | { status: "need_pin"; household: Household } // 비밀번호를 넣어야 함
  | { status: "set_pin"; household: Household } // 비밀번호가 초기화됨 → 새로 정해야 함
  | { status: "ok"; household: Household };

/**
 * /h/{link_key} 로 오는 모든 화면과 서버 액션이 쓰는 공통 확인 함수예요. (slices.md 공통 권한)
 * ① 열쇠로 집을 찾고 ② 이 브라우저가 비밀번호를 맞힌 적 있는지(서명된 쿠키) 확인해요.
 */
export async function getHouseholdAccess(
  linkKey: string,
): Promise<HouseholdAccess> {
  const household = await getHouseholdByKey(linkKey);
  if (!household) return { status: "not_found" };
  if (!household.pin_hash) return { status: "set_pin", household };

  const cookieStore = await cookies();
  const value = cookieStore.get(PIN_COOKIE_NAME)?.value;
  if (isValidAccess(value, household.id, household.pin_hash)) {
    return { status: "ok", household };
  }
  return { status: "need_pin", household };
}

/**
 * 이 브라우저에 "비밀번호 맞힘" 표시를 남겨요. (서버 액션 안에서만 부를 수 있어요)
 * 그 집 주소(/h/{link_key})에서만 쓰이고, 자바스크립트로 읽을 수 없고, 90일 동안 유지돼요.
 */
export async function grantAccess(
  household: Pick<Household, "id" | "link_key">,
  pinHash: string,
): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(PIN_COOKIE_NAME, signAccess(household.id, pinHash), {
    path: `/h/${household.link_key}`,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: PIN_COOKIE_MAX_AGE,
  });
}
