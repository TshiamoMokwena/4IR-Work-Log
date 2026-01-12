/**
 * 4IR Work Log - Users Routes
 * 
 * User management endpoints (Admin only)
 */

import { Router, Request, Response } from 'express';
import { eq } from 'drizzle-orm';
import { db, users, departments } from '../db/index.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { requireRole } from '../middleware/role.middleware.js';
import { z } from 'zod';

const router = Router();

// All routes require admin role
router.use(authenticate, requireRole('admin'));

// Validation schema for updates
const updateUserSchema = z.object({
    name: z.string().min(2).max(255).optional(),
    role: z.enum(['admin', 'user', 'audit']).optional(),
    departmentId: z.string().uuid().nullable().optional(),
});

/**
 * GET /api/users
 * List all users
 */
router.get('/', async (_req: Request, res: Response) => {
    try {
        const allUsers = await db.select({
            id: users.id,
            name: users.name,
            email: users.email,
            role: users.role,
            departmentId: users.departmentId,
            departmentName: departments.name,
            createdAt: users.createdAt,
        })
            .from(users)
            .leftJoin(departments, eq(users.departmentId, departments.id))
            .orderBy(users.name);

        res.json({ users: allUsers });
    } catch (error) {
        console.error('Get users error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

/**
 * GET /api/users/:id
 * Get a single user
 */
router.get('/:id', async (req: Request, res: Response) => {
    try {
        const [user] = await db.select({
            id: users.id,
            name: users.name,
            email: users.email,
            role: users.role,
            departmentId: users.departmentId,
            departmentName: departments.name,
            createdAt: users.createdAt,
        })
            .from(users)
            .leftJoin(departments, eq(users.departmentId, departments.id))
            .where(eq(users.id, req.params.id));

        if (!user) {
            res.status(404).json({ error: 'User not found' });
            return;
        }

        res.json({ user });
    } catch (error) {
        console.error('Get user error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

/**
 * PUT /api/users/:id
 * Update a user (role, department, name)
 */
router.put('/:id', async (req: Request, res: Response) => {
    try {
        const data = updateUserSchema.parse(req.body);

        // If departmentId is provided, verify it exists
        if (data.departmentId) {
            const [dept] = await db.select().from(departments).where(eq(departments.id, data.departmentId));
            if (!dept) {
                res.status(400).json({ error: 'Department not found' });
                return;
            }
        }

        const updateData: Record<string, unknown> = {};
        if (data.name !== undefined) updateData.name = data.name;
        if (data.role !== undefined) updateData.role = data.role;
        if (data.departmentId !== undefined) updateData.departmentId = data.departmentId;

        if (Object.keys(updateData).length === 0) {
            res.status(400).json({ error: 'No fields to update' });
            return;
        }

        const [updated] = await db.update(users)
            .set(updateData)
            .where(eq(users.id, req.params.id))
            .returning({
                id: users.id,
                name: users.name,
                email: users.email,
                role: users.role,
                departmentId: users.departmentId,
            });

        if (!updated) {
            res.status(404).json({ error: 'User not found' });
            return;
        }

        res.json({
            message: 'User updated successfully',
            user: updated,
        });
    } catch (error) {
        if (error instanceof z.ZodError) {
            res.status(400).json({ error: 'Validation failed', details: error.errors });
            return;
        }
        console.error('Update user error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

/**
 * DELETE /api/users/:id
 * Delete a user
 */
router.delete('/:id', async (req: Request, res: Response) => {
    try {
        // Prevent deleting yourself
        if (req.params.id === req.user!.userId) {
            res.status(400).json({ error: 'Cannot delete your own account' });
            return;
        }

        const [deleted] = await db.delete(users)
            .where(eq(users.id, req.params.id))
            .returning();

        if (!deleted) {
            res.status(404).json({ error: 'User not found' });
            return;
        }

        res.json({ message: 'User deleted successfully' });
    } catch (error) {
        console.error('Delete user error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

export default router;
