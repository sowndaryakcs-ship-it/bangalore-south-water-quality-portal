import { relations } from 'drizzle-orm';
import {
  doublePrecision,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name'),
  role: text('role').notNull().default('citizen'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const waterObservations = pgTable('water_observations', {
  id: serial('id').primaryKey(),
  observationKey: text('observation_key').notNull().unique(),
  userId: integer('user_id')
    .references(() => users.id)
    .notNull(),
  localityId: text('locality_id').notNull(),
  localityName: text('locality_name').notNull(),
  observerName: text('observer_name').notNull(),
  waterSource: text('water_source').notNull(),
  ph: doublePrecision('ph').notNull(),
  tds: integer('tds').notNull(),
  turbidity: doublePrecision('turbidity').notNull(),
  residualChlorine: doublePrecision('residual_chlorine').notNull(),
  notes: text('notes'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const complaints = pgTable('complaints', {
  id: serial('id').primaryKey(),
  referenceCode: text('reference_code').notNull().unique(),
  userId: integer('user_id')
    .references(() => users.id)
    .notNull(),
  reporterName: text('reporter_name').notNull(),
  address: text('address'),
  localityId: text('locality_id').notNull(),
  localityName: text('locality_name').notNull(),
  taluk: text('taluk'),
  district: text('district'),
  category: text('category').notNull(),
  assignedDepartment: text('assigned_department'),
  urgency: text('urgency').notNull().default('medium'),
  waterSource: text('water_source').notNull(),
  affectedHouseholds: integer('affected_households').notNull().default(1),
  description: text('description').notNull(),
  status: text('status').notNull().default('Pending'),
  adminNotes: text('admin_notes'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const usersRelations = relations(users, ({ many }) => ({
  observations: many(waterObservations),
  complaints: many(complaints),
}));

export const waterObservationsRelations = relations(waterObservations, ({ one }) => ({
  author: one(users, {
    fields: [waterObservations.userId],
    references: [users.id],
  }),
}));

export const complaintsRelations = relations(complaints, ({ one }) => ({
  reporter: one(users, {
    fields: [complaints.userId],
    references: [users.id],
  }),
}));
