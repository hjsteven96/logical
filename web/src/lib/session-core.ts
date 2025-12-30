import { SignJWT, jwtVerify } from "jose";
import { z } from "zod";

import { env } from "./env";

export const sessionSchema = z.object({
  userId: z.string(),
  role: z.union([z.literal("SUPER"), z.literal("TEACHER"), z.literal("STAFF")]),
  name: z.string(),
  teacherProfileId: z.string().optional(),
});

export type SessionPayload = z.infer<typeof sessionSchema>;

export async function signSession(payload: SessionPayload) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("8h")
    .sign(new TextEncoder().encode(env.authSecret));
}

export async function parseSession(token: string) {
  const { payload } = await jwtVerify(token, new TextEncoder().encode(env.authSecret));
  return sessionSchema.parse(payload);
}
