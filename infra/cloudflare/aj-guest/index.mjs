import { DurableObject } from "cloudflare:workers";
import { handleGuest } from "./handler.mjs";

const GLOBAL_PER_DAY = 40;
const VISITOR_PER_DAY = 8;

export class GuestQuota extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    ctx.storage.sql.exec(
      "CREATE TABLE IF NOT EXISTS counts (day TEXT NOT NULL, visitor TEXT NOT NULL, count INTEGER NOT NULL, PRIMARY KEY (day, visitor))",
    );
  }

  reserve(day, visitor) {
    const storage = this.ctx.storage;
    return storage.transactionSync(() => {
      storage.sql.exec("DELETE FROM counts WHERE day < ?", day);
      const count = (key) =>
        storage.sql
          .exec("SELECT count FROM counts WHERE day = ? AND visitor = ?", day, key)
          .toArray()[0]?.count ?? 0;
      if (count("total") >= GLOBAL_PER_DAY || count(visitor) >= VISITOR_PER_DAY) return false;
      for (const key of ["total", visitor]) {
        storage.sql.exec(
          "INSERT INTO counts (day, visitor, count) VALUES (?, ?, 1) ON CONFLICT(day, visitor) DO UPDATE SET count=count+1",
          day,
          key,
        );
      }
      return true;
    });
  }
}

export default { fetch: (request, env) => handleGuest(request, env) };
