/**
 * 4IR Work Log - API Client
 * 
 * Centralized API client for backend communication
 */

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

// ============================================
// HELPER FUNCTIONS
// ============================================

function getToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('token');
}

async function request<T>(
    endpoint: string,
    options: RequestInit = {}
): Promise<T> {
    const token = getToken();

    const headers: HeadersInit = {
        'Content-Type': 'application/json',
        ...options.headers,
    };

    if (token) {
        (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers,
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error || 'API request failed');
    }

    return data;
}

// ============================================
// AUTH API
// ============================================

export const auth = {
    register: (name: string, email: string, password: string, role?: string) =>
        request('/auth/register', {
            method: 'POST',
            body: JSON.stringify({ name, email, password, role }),
        }),

    login: (email: string, password: string) =>
        request<{ message: string; user: unknown; token: string }>('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password }),
        }),

    me: () => request<{ user: unknown }>('/auth/me'),
};

// ============================================
// DEPARTMENTS API
// ============================================

export const departments = {
    list: () => request<{ departments: unknown[] }>('/departments'),

    get: (id: string) => request<{ department: unknown }>(`/departments/${id}`),

    create: (name: string) =>
        request('/departments', {
            method: 'POST',
            body: JSON.stringify({ name }),
        }),

    update: (id: string, name: string) =>
        request(`/departments/${id}`, {
            method: 'PUT',
            body: JSON.stringify({ name }),
        }),

    delete: (id: string) =>
        request(`/departments/${id}`, {
            method: 'DELETE',
        }),
};

// ============================================
// PROJECTS API
// ============================================

export const projects = {
    list: (departmentId?: string) => {
        const query = departmentId ? `?department_id=${departmentId}` : '';
        return request<{ projects: unknown[] }>(`/projects${query}`);
    },

    get: (id: string) => request<{ project: unknown }>(`/projects/${id}`),

    create: (name: string, departmentId: string) =>
        request('/projects', {
            method: 'POST',
            body: JSON.stringify({ name, departmentId }),
        }),

    update: (id: string, name: string, departmentId: string) =>
        request(`/projects/${id}`, {
            method: 'PUT',
            body: JSON.stringify({ name, departmentId }),
        }),

    delete: (id: string) =>
        request(`/projects/${id}`, {
            method: 'DELETE',
        }),
};

// ============================================
// USERS API
// ============================================

export const users = {
    list: () => request<{ users: unknown[] }>('/users'),

    get: (id: string) => request<{ user: unknown }>(`/users/${id}`),

    update: (id: string, data: { name?: string; role?: string; departmentId?: string | null }) =>
        request(`/users/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data),
        }),

    delete: (id: string) =>
        request(`/users/${id}`, {
            method: 'DELETE',
        }),
};

// ============================================
// LOGS API
// ============================================

export const logs = {
    list: (filters?: { department_id?: string; project_id?: string; start_date?: string; end_date?: string }) => {
        const params = new URLSearchParams();
        if (filters) {
            Object.entries(filters).forEach(([key, value]) => {
                if (value) params.append(key, value);
            });
        }
        const query = params.toString() ? `?${params.toString()}` : '';
        return request<{ logs: unknown[] }>(`/logs${query}`);
    },

    myLogs: () => request<{ logs: unknown[] }>('/logs/my'),

    get: (id: string) => request<{ log: unknown }>(`/logs/${id}`),

    create: (data: {
        projectId: string;
        day: string;
        tasksWorkedOn: string;
        toolsUsed?: string;
        output?: string;
        proofLink?: string;
        challenges?: string;
        nextAction?: string;
    }) =>
        request('/logs', {
            method: 'POST',
            body: JSON.stringify(data),
        }),

    update: (id: string, data: {
        projectId: string;
        day: string;
        tasksWorkedOn: string;
        toolsUsed?: string;
        output?: string;
        proofLink?: string;
        challenges?: string;
        nextAction?: string;
    }) =>
        request(`/logs/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data),
        }),

    delete: (id: string) =>
        request(`/logs/${id}`, {
            method: 'DELETE',
        }),
};
