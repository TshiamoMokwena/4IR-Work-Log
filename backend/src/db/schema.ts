/**
 * 4IR Work Log - Database Schema
 * 
 * This file defines all database tables using Drizzle ORM.
 * Tables: departments, users, projects, logs
 */

import { pgTable, uuid, varchar, text, timestamp, date, pgEnum } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// Enum for user roles
export const userRoleEnum = pgEnum('user_role', ['admin', 'user', 'audit']);

// ============================================
// DEPARTMENTS TABLE
// ============================================
export const departments = pgTable('departments', {
    id: uuid('id').primaryKey().defaultRandom(),
    name: varchar('name', { length: 255 }).notNull().unique(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
});

// ============================================
// USERS TABLE
// ============================================
export const users = pgTable('users', {
    id: uuid('id').primaryKey().defaultRandom(),
    name: varchar('name', { length: 255 }).notNull(),
    email: varchar('email', { length: 255 }).notNull().unique(),
    password: varchar('password', { length: 255 }).notNull(),
    role: userRoleEnum('role').default('user').notNull(),
    departmentId: uuid('department_id').references(() => departments.id, { onDelete: 'set null' }),
    createdAt: timestamp('created_at').defaultNow().notNull(),
});

// ============================================
// PROJECTS TABLE
// ============================================
export const projects = pgTable('projects', {
    id: uuid('id').primaryKey().defaultRandom(),
    name: varchar('name', { length: 255 }).notNull(),
    departmentId: uuid('department_id').references(() => departments.id, { onDelete: 'cascade' }).notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
});

// ============================================
// LOGS TABLE (Daily Work Logs)
// ============================================
export const logs = pgTable('logs', {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
    projectId: uuid('project_id').references(() => projects.id, { onDelete: 'cascade' }).notNull(),
    day: date('day').notNull(),
    tasksWorkedOn: text('tasks_worked_on').notNull(),
    toolsUsed: text('tools_used'),
    output: text('output'),
    proofLink: varchar('proof_link', { length: 500 }),
    challenges: text('challenges'),
    nextAction: text('next_action'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
});

// ============================================
// RELATIONS
// ============================================
export const departmentsRelations = relations(departments, ({ many }) => ({
    users: many(users),
    projects: many(projects),
}));

export const usersRelations = relations(users, ({ one, many }) => ({
    department: one(departments, {
        fields: [users.departmentId],
        references: [departments.id],
    }),
    logs: many(logs),
}));

export const projectsRelations = relations(projects, ({ one, many }) => ({
    department: one(departments, {
        fields: [projects.departmentId],
        references: [departments.id],
    }),
    logs: many(logs),
}));

export const logsRelations = relations(logs, ({ one }) => ({
    user: one(users, {
        fields: [logs.userId],
        references: [users.id],
    }),
    project: one(projects, {
        fields: [logs.projectId],
        references: [projects.id],
    }),
}));

// ============================================
// TYPE EXPORTS
// ============================================
export type Department = typeof departments.$inferSelect;
export type NewDepartment = typeof departments.$inferInsert;

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;

export type Project = typeof projects.$inferSelect;
export type NewProject = typeof projects.$inferInsert;

export type Log = typeof logs.$inferSelect;
export type NewLog = typeof logs.$inferInsert;
