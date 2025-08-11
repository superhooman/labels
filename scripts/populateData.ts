import "./env";
import fs from "fs";
import { db } from "@src/server/db";
import { parse } from "csv-parse/sync";
import path from "path";
import { labels, reports, type LabelData } from "@src/server/db/schema";

type Label = LabelData & {
  unique_id: string;
};

type Report = {
    unique_id: string;
    ECH_REPORT: string;
}

const readCsv = <T>(fileName: string): Promise<T[]> => {
  return new Promise((resolve, reject) => {
    fs.readFile(fileName, "utf8", (err, data) => {
      if (err) {
        reject(err);
      } else {
        const records = parse<T>(data, {
          columns: true,
          skip_empty_lines: true,
        });
        resolve(records);
      }
    });
  });
};

export const main = async () => {
  const reportsData = await readCsv<Report>(
    path.join(process.cwd(), "scripts", "csv", "reports.csv"),
  );

  await Promise.all(
    reportsData.map(({ unique_id, ECH_REPORT }) => {
      return db.insert(reports).values({
        id: parseInt(unique_id, 10),
        text: ECH_REPORT,
      });
    }),
  );

  const labelsData = await readCsv<Label>(
    path.join(process.cwd(), "scripts", "csv", "labels.csv"),
  );

  await Promise.all(
    labelsData.map(({ unique_id, ...data }) => {
      return db.insert(labels).values({
        reportId: parseInt(unique_id, 10),
        data,
        viewed: false,
      });
    }),
  );
};

await main();
