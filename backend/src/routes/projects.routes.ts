/**
 * 4IR Work Log - Projects Routes
 * 
 * CRUD endpoints for projects (Admin only)
 */

import { Router, Request, Response } from 'express';
import { eq } from 'drizzle-orm';
import { db, projects, departments } from '../db/index.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { requireRole } from '../middleware/role.middleware.js';
import { z } from 'zod';

const router = Router();

// All routes require admin role
router.use(authenticate, requireRole('admin'));

// Validation schema
const projectSchema = z.object({
    name: z.string().min(2).max(255),
    departmentId: z.string().uuid(),
});

/**
 * GET /api/projects
 * List all projects, optionally filtered by department
 */
router.get('/', async (req: Request, res: Response) => {
    try {
        const departmentId = req.query.department_id as string | undefined;

        let query = db.select({
            id: projects.id,
            name: projects.name,
            departmentId: projects.departmentId,
            departmentName: departments.name,
            createdAt: projects.createdAt,
        })
            .from(projects)
            .leftJoin(departments, eq(projects.departmentId, departments.id))
            .orderBy(projects.name);

        if (departmentId) {
            const allProjects = await db.select({
                id: projects.id,
                name: projects.name,
                departmentId: projects.departmentId,
                departmentName: departments.name,
                createdAt: projects.createdAt,
            })
                .from(projects)
                .leftJoin(departments, eq(projects.departmentId, departments.id))
                .where(eq(projects.departmentId, departmentId))
                .orderBy(projects.name);

            res.json({ projects: allProjects });
            return;
        }

        const allProjects = await query;
        res.json({ projects: allProjects });
    } catch (error) {
        console.error('Get projects error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

/**
 * GET /api/projects/:id
 * Get a single project
 */
router.get('/:id', async (req: Request, res: Response) => {
    try {
        const [project] = await db.select({
            id: projects.id,
            name: projects.name,
            departmentId: projects.departmentId,
            departmentName: departments.name,
            createdAt: projects.createdAt,
        })
            .from(projects)
            .leftJoin(departments, eq(projects.departmentId, departments.id))
            .where(eq(projects.id, req.params.id));

        if (!project) {
            res.status(404).json({ error: 'Project not found' });
            return;
        }

        res.json({ project });
    } catch (error) {
        console.error('Get project error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

/**
 * POST /api/projects
 * Create a new project
 */
router.post('/', async (req: Request, res: Response) => {
    try {
        const data = projectSchema.parse(req.body);

        // Verify department exists
        const [dept] = await db.select().from(departments).where(eq(departments.id, data.departmentId));
        if (!dept) {
            res.status(400).json({ error: 'Department not found' });
            return;
        }

        const [newProject] = await db.insert(projects).values(data).returning();

        res.status(201).json({
            message: 'Project created successfully',
            project: newProject,
        });
    } catch (error) {
        if (error instanceof z.ZodError) {
            res.status(400).json({ error: 'Validation failed', details: error.errors });
            return;
        }
        console.error('Create project error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

/**
 * PUT /api/projects/:id
 * Update a project
 */
router.put('/:id', async (req: Request, res: Response) => {
    try {
        const data = projectSchema.parse(req.body);

        // Verify department exists
        const [dept] = await db.select().from(departments).where(eq(departments.id, data.departmentId));
        if (!dept) {
            res.status(400).json({ error: 'Department not found' });
            return;
        }

        const [updated] = await db.update(projects)
            .set(data)
            .where(eq(projects.id, req.params.id))
            .returning();

        if (!updated) {
            res.status(404).json({ error: 'Project not found' });
            return;
        }

        res.json({
            message: 'Project updated successfully',
            project: updated,
        });
    } catch (error) {
        if (error instanceof z.ZodError) {
            res.status(400).json({ error: 'Validation failed', details: error.errors });
            return;
        }
        console.error('Update project error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

/**
 * DELETE /api/projects/:id
 * Delete a project
 */
router.delete('/:id', async (req: Request, res: Response) => {
    try {
        const [deleted] = await db.delete(projects)
            .where(eq(projects.id, req.params.id))
            .returning();

        if (!deleted) {
            res.status(404).json({ error: 'Project not found' });
            return;
        }

        res.json({ message: 'Project deleted successfully' });
    } catch (error) {
        console.error('Delete project error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

export default router;
