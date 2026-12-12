"use server";

import { redirect } from "next/navigation";
import { grantAccess } from "@/lib/access";
import {
  createHousehold,
  DEFAULT_PERSON1_NAME,
  DEFAULT_PERSON2_NAME,
  NAME_MAX_LENGTH,
} from "@/lib/households";
import { hashPin, PIN_PATTERN } from "@/lib/pin";

export type StartState = { error: string | null };

function cleanName(value: FormDataEntryValue | null, fallback: string) {
  const name = typeof value === "string" ? value.trim() : "";
  return name === "" ? fallback : name;
}

// "결산 시작하기" 버튼이 부르는 서버 액션이에요. (slices.md S1)
// 누구나 새 집을 만들 수 있어요. 서버에서 이름·비밀번호를 다시 확인해요.
export async function startSettlement(
  _prev: StartState,
  formData: FormData,
): Promise<StartState> {
  const person1Name = cleanName(formData.get("person1"), DEFAULT_PERSON1_NAME);
  const person2Name = cleanName(formData.get("person2"), DEFAULT_PERSON2_NAME);
  const pin = String(formData.get("pin") ?? "");

  if (
    [...person1Name].length > NAME_MAX_LENGTH ||
    [...person2Name].length > NAME_MAX_LENGTH
  ) {
    return { error: `이름은 ${NAME_MAX_LENGTH}자까지 적을 수 있어요.` };
  }
  if (!PIN_PATTERN.test(pin)) {
    return { error: "비밀번호는 숫자 4자리로 정해 주세요." };
  }

  let linkKey: string;
  try {
    const pinHash = await hashPin(pin);
    const household = await createHousehold({ person1Name, person2Name, pinHash });
    // 만든 사람 브라우저는 바로 들어갈 수 있게 "맞힘" 표시를 남겨요.
    await grantAccess(household, pinHash);
    linkKey = household.link_key;
  } catch (e) {
    console.error(e);
    return { error: "결산을 만들지 못했어요. 잠시 뒤에 다시 눌러 주세요." };
  }

  // redirect는 try 밖에서 불러야 해요.
  redirect(`/h/${linkKey}/welcome`);
}
