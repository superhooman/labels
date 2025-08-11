// Example model schema from the Drizzle docs
// https://orm.drizzle.team/docs/sql-schema-declaration

// import { sql } from "drizzle-orm";
import { sqliteTableCreator } from "drizzle-orm/sqlite-core";

/**
 * This is an example of how to use the multi-project schema feature of Drizzle ORM. Use the same
 * database instance for multiple projects.
 *
 * @see https://orm.drizzle.team/docs/goodies#multi-project-schema
 */
export const createTable = sqliteTableCreator((name) => `labels_${name}`);

export const LABELS = [
    "Aortic Valve Gradient",
    "Aortic Valve Velocity",
    "Classification of Aortic Root Size",
    "Aortic Valve Calcification",
    "Aortic Valve Mobility",
    "Aortic Valve Structure (Tri vs Bi)",
    "IVS Thickness in Diastole Classification",
    "LAVI (Left Atrial Volume Index) Regression",
    "Linear LA Dimension",
    "LV Geometry Classification",
    "LV Mass Indexed Classification",
    "LV End-Diastolic Diameter",
    "Ejection Fraction",
    "E/A Ratio",
    "Mitral Valve Calcification",
    "Mitral Valve E-wave Deceleration Time (EDT)",
    "Mitral Valve Regurgitation",
    "Pulmonary Valve Regurgitation",
    "LA Size Classification",
    "RA Size Classification",
    "RV Size Classification",
    "RVSP",
    "Tricuspid Valve Regurgitation",
    "Relative Wall Thickness (RWT)",
    "Heart Failure",
    "Ischemic Heart Disease",
    "Atherosclerotic Heart Disease"
] as const;

export type Labels = typeof LABELS[number];
export type LabelData = Record<Labels, string>;

export const reports = createTable(
  "report",
  (d) => ({
    id: d.integer({ mode: "number" }).primaryKey(),
    text: d.text().notNull(),
  })
);

export type Report = typeof reports.$inferSelect;

export const labels = createTable(
  "label",
  (d) => ({
    reportId: d.integer({ mode: "number" }).references(() => reports.id).notNull(),
    data: d.blob({ mode: 'json' }).$type<LabelData>().default({} as LabelData).notNull(),
    viewed: d.integer({ mode: 'boolean'}).default(true).notNull(),
  })
);

export type Label = typeof labels.$inferSelect;