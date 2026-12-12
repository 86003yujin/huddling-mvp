"use server";

import { getHouseholdAccess, grantAccess } from "@/lib/access";
import { updateHouseholdPin } from "@/lib/households";
import {
  checkPin,
  hashPin,
  PIN_LOCK_MINUTES,
  PIN_MAX_FAILS,
  PIN_PATTERN,
} from "@/lib/pin";

export type PinState = { error: string | null };

// 비밀번호 입력 화면의 "열기" 버튼이 부르는 서버 액션이에요. (slices.md S1, D-17)
// 비밀번호가 초기화된 집이면 넣은 숫자를 새 비밀번호로 정해요.
export async function submitPin(
  linkKey: string,
  _prev: PinState,
  formData: FormData,
): Promise<PinState> {
  const pin = String(formData.get("pin") ?? "");
  if (!PIN_PATTERN.test(pin)) {
    return { error: "숫자 4자리를 넣어 주세요." };
  }

  const access = await getHouseholdAccess(linkKey);
  if (access.status === "not_found") {
    return { error: "찾을 수 없는 결산이에요." };
  }
  if (access.status === "ok") return { error: null };

  const { household } = access;

  // 초기화된 집: 새 비밀번호 정하기
  if (access.status === "set_pin") {
    const pinHash = await hashPin(pin);
    await updateHouseholdPin(household.id, {
      pin_hash: pinHash,
      pin_failed_count: 0,
      pin_locked_until: null,
    });
    await grantAccess(household, pinHash);
    return { error: null };
  }

  // 잠겨 있으면 맞든 틀리든 받지 않아요.
  const now = Date.now();
  const lockedUntil = household.pin_locked_until
    ? Date.parse(household.pin_locked_until)
    : 0;
  if (lockedUntil > now) {
    const minutes = Math.ceil((lockedUntil - now) / 60000);
    return { error: `5번 틀려서 잠겼어요. ${minutes}분 뒤에 다시 해 주세요.` };
  }

  const pinHash = household.pin_hash!;
  if (await checkPin(pin, pinHash)) {
    await updateHouseholdPin(household.id, {
      pin_failed_count: 0,
      pin_locked_until: null,
    });
    // 쿠키를 남기면 지금 화면이 서버에서 다시 그려져 결산 화면이 보여요.
    await grantAccess(household, pinHash);
    return { error: null };
  }

  const fails = household.pin_failed_count + 1;
  if (fails >= PIN_MAX_FAILS) {
    await updateHouseholdPin(household.id, {
      pin_failed_count: 0,
      pin_locked_until: new Date(now + PIN_LOCK_MINUTES * 60000).toISOString(),
    });
    return {
      error: `5번 틀려서 잠겼어요. ${PIN_LOCK_MINUTES}분 뒤에 다시 해 주세요.`,
    };
  }
  await updateHouseholdPin(household.id, { pin_failed_count: fails });
  return { error: `틀렸어요. ${PIN_MAX_FAILS - fails}번 남았어요.` };
}
