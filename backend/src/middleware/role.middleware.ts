/**
 * 4IR Work Log - Role-Based Access Control Middleware
 * 
 * Restricts access to routes based on user roles
 */

import { Request, Response, NextFunction } from 'express';

type Role = 'admin' | 'user' | 'audit';

/**
 * Middleware factory to restrict access to specific roles
 * @param allowedRoles - Array of roles that can access the route
 */
export function requireRole(...allowedRoles: Role[]) {
    return (req: Request, res: Response, next: NextFunction): void => {
        if (!req.user) {
            res.status(401).json({ error: 'Authentication required' });
            return;
        }

        if (!allowedRoles.includes(req.user.role)) {
            res.status(403).json({ error: 'Insufficient permissions' });
            return;
        }

        next();
    };
}
