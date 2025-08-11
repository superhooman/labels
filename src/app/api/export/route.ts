import { db } from "@src/server/db";
import { labels } from "@src/server/db/schema";
import type { NextRequest } from "next/server";
import { stringify } from "csv-stringify/sync";

const handler = async(req: NextRequest) => {
    const rows = await db.select().from(labels);

    const csv = stringify(rows.map((el) => ({ unique_id: el.reportId, ...el.data })), { header: true });

    return new Response(csv, {
        headers: {
            "Content-Type": "text/csv",
            "Content-Disposition": "attachment; filename=labels.csv",
        },
    });
};

export const GET = handler;
