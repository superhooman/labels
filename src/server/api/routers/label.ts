import { z } from "zod";

import { createTRPCRouter, publicProcedure } from "@src/server/api/trpc";
import { labels, reports, type Label, type LabelData, type Report } from "@src/server/db/schema";
import { eq } from "drizzle-orm";

interface LastViewedSuccess {
  success: true;
  data: {
    report: Report;
    label: Label;
  };
  reportCount: number;
}

interface LastViewedError {
  success: false;
  message: string;
}

export const labelRouter = createTRPCRouter({
  getNextNotViewed: publicProcedure
    .query(async ({ ctx }) => {
      const nextNotViewed = await ctx.db
        .select()
        .from(labels)
        .where(eq(labels.viewed, false))
        .limit(1)
        .leftJoin(reports, eq(labels.reportId, reports.id));

      if (nextNotViewed.length === 0) {
        return { success: false, message: "No more labels to view." } as LastViewedError;
      }

      const reportCount = await ctx.db.$count(reports);

      return { success: true, data: nextNotViewed[0], reportCount } as LastViewedSuccess;
    }),
  submitLabel: publicProcedure
    .input(z.object({
      reportId: z.number(),
      data: z.record(z.string()),
    }))
    .mutation(async ({ ctx, input }) => {
      const { reportId, data } = input;

      await ctx.db.update(labels).set({
        data: data as LabelData,
        viewed: true,
      }).where(eq(labels.reportId, reportId));

      return { success: true };
    }),
});
