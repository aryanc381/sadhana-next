// Server-only environment. Read lazily so `next build` works without secrets.
export const env = {
  get DATABASE_URL() {
    return process.env.DATABASE_URL ?? ""
  },
  get JWT_SECRET() {
    return process.env.JWT_SECRET ?? ""
  },
  get JWT_EXPIRES_IN() {
    return process.env.JWT_EXPIRES_IN ?? "7d"
  },
  get COOKIE_NAME() {
    return process.env.COOKIE_NAME ?? "sadhana_token"
  },
}
