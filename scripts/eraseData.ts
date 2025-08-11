/* eslint-disable drizzle/enforce-delete-with-where */
import { db } from "@src/server/db";
import "./env";
import { labels, reports } from "@src/server/db/schema";

export const main = async () => {
  await db.delete(labels);
  await db.delete(reports);
};

await main();
