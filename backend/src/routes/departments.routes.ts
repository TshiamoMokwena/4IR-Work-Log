/**
 * 4IR Work Log - Departments Routes
 * 
 * CRUD endpoints for departments (Admin only)
 */

import { Router, Request, Response } from 'express';
import { eq } from 'drizzle-orm';
import { db, departments } from '../db/index.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { requireRole } from '../middleware/role.middleware.js';
import { z } from 'zod';

const router = Router();

// All routes require admin role
router.use(authenticate, requireRole('admin'));

// Validation schema
const departmentSchema = z.object({
    name: z.string().min(2).max(255),
});

/**
 * GET /api/departments
 * List all departments
 */
router.get('/', async (_req: Request, res: Response) => {
    try {
        const allDepartments = await db.select().from(departments).orderBy(departments.name);
        res.json({ departments: allDepartments });
    } catch (error) {
        console.error('Get departments error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

/**
 * GET /api/departments/:id
 * Get a single department
 */
router.get('/:id', async (req: Request, res: Response) => {
    try {
        const [department] = await db.select().from(departments).where(eq(departments.id, req.params.id));

        if (!department) {
            res.status(404).json({ error: 'Department not found' });
            return;
        }

        res.json({ department });
    } catch (error) {
        console.error('Get department error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

/**
 * POST /api/departments
 * Create a new department
 */
router.post('/', async (req: Request, res: Response) => {
    try {
        const data = departmentSchema.parse(req.body);

        // Check if name already exists
        const existing = await db.select().from(departments).where(eq(departments.name, data.name));
        if (existing.length > 0) {
            res.status(400).json({ error: 'Department name already exists' });
            return;
        }

        const [newDepartment] = await db.insert(departments).values(data).returning();

        res.status(201).json({
            message: 'Department created successfully',
            department: newDepartment,
        });
    } catch (error) {
        if (error instanceof z.ZodError) {
            res.status(400).json({ error: 'Validation failed', details: error.errors });
            return;
        }
        console.error('Create department error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

/**
 * PUT /api/departments/:id
 * Update a department
 */
router.put('/:id', async (req: Request, res: Response) => {
    try {
        const data = departmentSchema.parse(req.body);

        const [updated] = await db.update(departments)
            .set({ name: data.name })
            .where(eq(departments.id, req.params.id))
            .returning();

        if (!updated) {
            res.status(404).json({ error: 'Department not found' });
            return;
        }

        res.json({
            message: 'Department updated successfully',
            department: updated,
        });
    } catch (error) {
        if (error instanceof z.ZodError) {
            res.status(400).json({ error: 'Validation failed', details: error.errors });
            return;
        }
        console.error('Update department error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

/**
 * DELETE /api/departments/:id
 * Delete a department
 */
router.delete('/:id', async (req: Request, res: Response) => {
    try {
        const [deleted] = await db.delete(departments)
            .where(eq(departments.id, req.params.id))
            .returning();

        if (!deleted) {
            res.status(404).json({ error: 'Department not found' });
            return;
        }

        res.json({ message: 'Department deleted successfully' });
    } catch (error) {
        console.error('Delete department error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

export default router;
