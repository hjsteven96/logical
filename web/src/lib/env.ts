const AUTH_SECRET = process.env.AUTH_SECRET ?? "dev-secret-change-me";

export const env = {
  authSecret: AUTH_SECRET,
};
