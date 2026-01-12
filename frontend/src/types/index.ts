/**
 * 4IR Work Log - Type Definitions
 */

export type UserRole = 'admin' | 'user' | 'audit';

export interface User {
    id: string;
    name: string;
    email: string;
    role: UserRole;
    departmentId: string | null;
    departmentName?: string;
    createdAt: string;
}

export interface Department {
    id: string;
    name: string;
    createdAt: string;
}

export interface Project {
    id: string;
    name: string;
    departmentId: string;
    departmentName?: string;
    createdAt: string;
}

export interface WorkLog {
    id: string;
    userId: string;
    userName?: string;
    userEmail?: string;
    projectId: string;
    projectName?: string;
    departmentId?: string;
    departmentName?: string;
    day: string;
    tasksWorkedOn: string;
    toolsUsed: string | null;
    output: string | null;
    proofLink: string | null;
    challenges: string | null;
    nextAction: string | null;
    createdAt: string;
}

export interface AuthResponse {
    message: string;
    user: User;
    token: string;
}

export interface ApiError {
    error: string;
    details?: unknown;
}
