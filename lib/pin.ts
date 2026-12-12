import "server-only";

import {
  createHmac,
  randomBytes,
  scrypt as scryptCallback,
  timingSafeEqual,
} from "node:crypto";
import { promisify } from "node:util";

// 집 비밀번호(숫자 4자리) 관련 도구예요. (decisions.md D-17)
const scrypt = promisify(scryptCallback) as (
  password: string,
  salt: Buffer,
  keylen: number,
) => Promise<Buffer>;

export const PIN_PATTERN = /^\d{4}$/;
export const PIN_MAX_FAILS = 5;
export const PIN_LOCK_MINUTES = 15;
export const PIN_COOKIE_NAME = "pin_ok";
export const PIN_COOKIE_MAX_AGE = 60 * 60 * 24 * 90; // 90일

/** 비밀번호를 되돌릴 수 없는 모양(scrypt + 무작위 소금값)으로 바꿔요. */
export async function hashPin(pin: string): Promise<string> {
  const salt = randomBytes(16);
  const hash = await scrypt(pin, salt, 32);
  return `scrypt$${salt.toString("hex")}$${hash.toString("hex")}`;
}

/** 넣은 비밀번호가 저장된 해시와 맞는지 확인해요. */
export async function checkPin(pin: string, stored: string): Promise<boolean> {
  const [kind, saltHex, hashHex] = stored.split("$");
  if (kind !== "scrypt" || !saltHex || !hashHex) return false;
  const expected = Buffer.from(hashHex, "hex");
  const actual = await scrypt(pin, Buffer.from(saltHex, "hex"), expected.length);
  return timingSafeEqual(actual, expected);
}

function cookieSecret(): string {
  const secret = process.env.PIN_COOKIE_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error(
      "PIN_COOKIE_SECRET이 없어요. .env.local(배포는 Vercel 환경 변수)에 32글자 이상으로 넣어 주세요.",
    );
  }
  return secret;
}

/**
 * "이 브라우저는 이 집 비밀번호를 맞혔다"는 표시 값이에요.
 * 서버만 아는 값으로 서명해서, 브라우저가 흉내 낼 수 없어요.
 * 비밀번호가 바뀌면(해시가 바뀌면) 예전 표시는 자동으로 쓸 수 없게 돼요.
 */
export function signAccess(householdId: string, pinHash: string): string {
  return createHmac("sha256", cookieSecret())
    .update(`${householdId}.${pinHash}`)
    .digest("base64url");
}

export function isValidAccess(
  cookieValue: string | undefined,
  householdId: string,
  pinHash: string,
): boolean {
  if (!cookieValue) return false;
  const expected = Buffer.from(signAccess(householdId, pinHash));
  const actual = Buffer.from(cookieValue);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}
