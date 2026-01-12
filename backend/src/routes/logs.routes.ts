/**
 * 4IR Work Log - Logs Routes
 * 
 * Daily work log CRUD endpoints
 */

import { Router, Request, Response } from 'express';
import { eq, and, gte, lte, desc } from 'drizzle-orm';
import { db, logs, users, projects, departments } from '../db/index.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { requireRole } from '../middleware/role.middleware.js';
import { z } from 'zod';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Validation schemas
const logSchema = z.object({
    projectId: z.string().uuid(),
    day: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'),
    tasksWorkedOn: z.string().min(1),
    toolsUsed: z.string().optional(),
    output: z.string().optional(),
    proofLink: z.string().url().optional().or(z.literal('')),
    challenges: z.string().optional(),
    nextAction: z.string().optional(),
});

/**
 * GET /api/logs
 * List all logs (Admin and Audit only)
 * Supports filtering by department, project, date range
 */
router.get('/', requireRole('admin', 'audit'), async (req: Request, res: Response) => {
    try {
        const { department_id, project_id, start_date, end_date } = req.query;

        // Build conditions array
        const conditions = [];

        if (project_id) {
            conditions.push(eq(logs.projectId, project_id as string));
        }

        if (start_date) {
            conditions.push(gte(logs.day, start_date as string));
        }

        if (end_date) {
            conditions.push(lte(logs.day, end_date as string));
        }

        let query = db.select({
            id: logs.id,
            day: logs.day,
            tasksWorkedOn: logs.tasksWorkedOn,
            toolsUsed: logs.toolsUsed,
            output: logs.output,
            proofLink: logs.proofLink,
            challenges: logs.challenges,
            nextAction: logs.nextAction,
            createdAt: logs.createdAt,
            userId: logs.userId,
            userName: users.name,
            userEmail: users.email,
            projectId: logs.projectId,
            projectName: projects.name,
            departmentId: projects.departmentId,
            departmentName: departments.name,
        })
            .from(logs)
            .leftJoin(users, eq(logs.userId, users.id))
            .leftJoin(projects, eq(logs.projectId, projects.id))
            .leftJoin(departments, eq(projects.departmentId, departments.id))
            .orderBy(desc(logs.day), desc(logs.createdAt));

        let allLogs;

        if (conditions.length > 0) {
            allLogs = await db.select({
                id: logs.id,
                day: logs.day,
                tasksWorkedOn: logs.tasksWorkedOn,
                toolsUsed: logs.toolsUsed,
                output: logs.output,
                proofLink: logs.proofLink,
                challenges: logs.challenges,
                nextAction: logs.nextAction,
                createdAt: logs.createdAt,
                userId: logs.userId,
                userName: users.name,
                userEmail: users.email,
                projectId: logs.projectId,
                projectName: projects.name,
                departmentId: projects.departmentId,
                departmentName: departments.name,
            })
                .from(logs)
                .leftJoin(users, eq(logs.userId, users.id))
                .leftJoin(projects, eq(logs.projectId, projects.id))
                .leftJoin(departments, eq(projects.departmentId, departments.id))
                .where(and(...conditions))
                .orderBy(desc(logs.day), desc(logs.createdAt));
        } else {
            allLogs = await query;
        }

        // Additional filtering by department (needs post-query filter since it's a join)
        if (department_id) {
            allLogs = allLogs.filter(log => log.departmentId === department_id);
        }

        res.json({ logs: allLogs });
    } catch (error) {
        console.error('Get logs error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

/**
 * GET /api/logs/my
 * Get current user's logs
 */
router.get('/my', async (req: Request, res: Response) => {
    try {
        const userLogs = await db.select({
            id: logs.id,
            day: logs.day,
            tasksWorkedOn: logs.tasksWorkedOn,
            toolsUsed: logs.toolsUsed,
            output: logs.output,
            proofLink: logs.proofLink,
            challenges: logs.challenges,
            nextAction: logs.nextAction,
            createdAt: logs.createdAt,
            projectId: logs.projectId,
            projectName: projects.name,
            departmentName: departments.name,
        })
            .from(logs)
            .leftJoin(projects, eq(logs.projectId, projects.id))
            .leftJoin(departments, eq(projects.departmentId, departments.id))
            .where(eq(logs.userId, req.user!.userId))
            .orderBy(desc(logs.day), desc(logs.createdAt));

        res.json({ logs: userLogs });
    } catch (error) {
        console.error('Get my logs error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

/**
 * GET /api/logs/:id
 * Get a single log entry
 */
router.get('/:id', async (req: Request, res: Response) => {
    try {
        const [log] = await db.select({
            id: logs.id,
            day: logs.day,
            tasksWorkedOn: logs.tasksWorkedOn,
            toolsUsed: logs.toolsUsed,
            output: logs.output,
            proofLink: logs.proofLink,
            challenges: logs.challenges,
            nextAction: logs.nextAction,
            createdAt: logs.createdAt,
            userId: logs.userId,
            userName: users.name,
            projectId: logs.projectId,
            projectName: projects.name,
            departmentName: departments.name,
        })
            .from(logs)
            .leftJoin(users, eq(logs.userId, users.id))
            .leftJoin(projects, eq(logs.projectId, projects.id))
            .leftJoin(departments, eq(projects.departmentId, departments.id))
            .where(eq(logs.id, req.params.id));

        if (!log) {
            res.status(404).json({ error: 'Log not found' });
            return;
        }

        // Only allow access to own logs unless admin/audit
        if (log.userId !== req.user!.userId && !['admin', 'audit'].includes(req.user!.role)) {
            res.status(403).json({ error: 'Access denied' });
            return;
        }

        res.json({ log });
    } catch (error) {
        console.error('Get log error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

/**
 * POST /api/logs
 * Create a new log entry
 */
router.post('/', async (req: Request, res: Response) => {
    try {
        const data = logSchema.parse(req.body);

        // Verify project exists
        const [project] = await db.select().from(projects).where(eq(projects.id, data.projectId));
        if (!project) {
            res.status(400).json({ error: 'Project not found' });
            return;
        }

        const [newLog] = await db.insert(logs).values({
            userId: req.user!.userId,
            projectId: data.projectId,
            day: data.day,
            tasksWorkedOn: data.tasksWorkedOn,
            toolsUsed: data.toolsUsed || null,
            output: data.output || null,
            proofLink: data.proofLink || null,
            challenges: data.challenges || null,
            nextAction: data.nextAction || null,
        }).returning();

        res.status(201).json({
            message: 'Log created successfully',
            log: newLog,
        });
    } catch (error) {
        if (error instanceof z.ZodError) {
            res.status(400).json({ error: 'Validation failed', details: error.errors });
            return;
        }
        console.error('Create log error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

/**
 * PUT /api/logs/:id
 * Update a log entry (own logs only, or admin)
 */
router.put('/:id', async (req: Request, res: Response) => {
    try {
        const data = logSchema.parse(req.body);

        // Check ownership
        const [existing] = await db.select().from(logs).where(eq(logs.id, req.params.id));
        if (!existing) {
            res.status(404).json({ error: 'Log not found' });
            return;
        }

        if (existing.userId !== req.user!.userId && req.user!.role !== 'admin') {
            res.status(403).json({ error: 'Can only edit your own logs' });
            return;
        }

        // Verify project exists
        const [project] = await db.select().from(projects).where(eq(projects.id, data.projectId));
        if (!project) {
            res.status(400).json({ error: 'Project not found' });
            return;
        }

        const [updated] = await db.update(logs)
            .set({
                projectId: data.projectId,
                day: data.day,
                tasksWorkedOn: data.tasksWorkedOn,
                toolsUsed: data.toolsUsed || null,
                output: data.output || null,
                proofLink: data.proofLink || null,
                challenges: data.challenges || null,
                nextAction: data.nextAction || null,
            })
            .where(eq(logs.id, req.params.id))
            .returning();

        res.json({
            message: 'Log updated successfully',
            log: updated,
        });
    } catch (error) {
        if (error instanceof z.ZodError) {
            res.status(400).json({ error: 'Validation failed', details: error.errors });
            return;
        }
        console.error('Update log error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

/**
 * DELETE /api/logs/:id
 * Delete a log entry (own logs only, or admin)
 */
router.delete('/:id', async (req: Request, res: Response) => {
    try {
        // Check ownership
        const [existing] = await db.select().from(logs).where(eq(logs.id, req.params.id));
        if (!existing) {
            res.status(404).json({ error: 'Log not found' });
            return;
        }

        if (existing.userId !== req.user!.userId && req.user!.role !== 'admin') {
            res.status(403).json({ error: 'Can only delete your own logs' });
            return;
        }

        await db.delete(logs).where(eq(logs.id, req.params.id));

        res.json({ message: 'Log deleted successfully' });
    } catch (error) {
        console.error('Delete log error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

export default router;
