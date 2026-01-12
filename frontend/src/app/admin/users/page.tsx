'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import { getStoredUser, isAuthenticated } from '@/lib/auth';
import { users, departments } from '@/lib/api';
import { User, Department } from '@/types';

export default function UsersPage() {
    const router = useRouter();
    const [usersList, setUsersList] = useState<User[]>([]);
    const [departmentsList, setDepartmentsList] = useState<Department[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingUser, setEditingUser] = useState<User | null>(null);
    const [formData, setFormData] = useState({ name: '', role: '', departmentId: '' });
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (!isAuthenticated()) {
            router.push('/login');
            return;
        }

        const user = getStoredUser();
        if (!user || user.role !== 'admin') {
            router.push('/');
            return;
        }

        loadData();
    }, [router]);

    const loadData = async () => {
        try {
            const [usersRes, deptRes] = await Promise.all([
                users.list(),
                departments.list(),
            ]);
            setUsersList(usersRes.users as User[]);
            setDepartmentsList(deptRes.departments as Department[]);
        } catch (err) {
            console.error('Failed to load data:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (user: User) => {
        setEditingUser(user);
        setFormData({
            name: user.name,
            role: user.role,
            departmentId: user.departmentId || '',
        });
        setShowForm(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingUser) return;

        setError('');
        setSubmitting(true);

        try {
            await users.update(editingUser.id, {
                name: formData.name,
                role: formData.role,
                departmentId: formData.departmentId || null,
            });
            setShowForm(false);
            setEditingUser(null);
            loadData();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Update failed');
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this user?')) {
            return;
        }

        try {
            await users.delete(id);
            loadData();
        } catch (err) {
            alert(err instanceof Error ? err.message : 'Failed to delete');
        }
    };

    const getRoleBadgeClass = (role: string) => {
        const classes: Record<string, string> = {
            admin: 'badge badge-admin',
            user: 'badge badge-user',
            audit: 'badge badge-audit',
        };
        return classes[role] || 'badge badge-user';
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="w-16 h-16 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <div className="min-h-screen">
            <Navbar />

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="mb-8">
                    <h1 className="page-heading">Users</h1>
                    <p className="text-slate-400 mt-2">Manage user roles and department assignments</p>
                </div>

                {/* Form Modal */}
                {showForm && editingUser && (
                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                        <div className="card p-6 w-full max-w-md animate-slide-up">
                            <h2 className="text-xl font-semibold text-white mb-6">Edit User</h2>

                            {error && (
                                <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm">
                                    {error}
                                </div>
                            )}

                            <form onSubmit={handleSubmit}>
                                <div className="mb-4">
                                    <label className="label">Name</label>
                                    <input
                                        type="text"
                                        className="input"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        required
                                    />
                                </div>

                                <div className="mb-4">
                                    <label className="label">Email</label>
                                    <input
                                        type="email"
                                        className="input bg-slate-800 cursor-not-allowed"
                                        value={editingUser.email}
                                        disabled
                                    />
                                    <p className="text-xs text-slate-500 mt-1">Email cannot be changed</p>
                                </div>

                                <div className="mb-4">
                                    <label className="label">Role</label>
                                    <select
                                        className="select"
                                        value={formData.role}
                                        onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                                        required
                                    >
                                        <option value="user">User</option>
                                        <option value="admin">Admin</option>
                                        <option value="audit">Audit</option>
                                    </select>
                                </div>

                                <div className="mb-6">
                                    <label className="label">Department</label>
                                    <select
                                        className="select"
                                        value={formData.departmentId}
                                        onChange={(e) => setFormData({ ...formData, departmentId: e.target.value })}
                                    >
                                        <option value="">No department</option>
                                        {departmentsList.map((dept) => (
                                            <option key={dept.id} value={dept.id}>
                                                {dept.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="flex gap-3">
                                    <button type="submit" className="btn-primary flex-1" disabled={submitting}>
                                        {submitting ? 'Saving...' : 'Update User'}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setShowForm(false)}
                                        className="btn-secondary"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {/* Users List */}
                {usersList.length === 0 ? (
                    <div className="card p-12 text-center">
                        <svg className="w-16 h-16 mx-auto text-slate-600 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                        </svg>
                        <h3 className="text-xl font-medium text-white mb-2">No users yet</h3>
                        <p className="text-slate-400">Users will appear here after they register.</p>
                    </div>
                ) : (
                    <div className="card overflow-hidden">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-slate-700">
                                    <th className="px-6 py-4 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">Name</th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">Email</th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">Role</th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">Department</th>
                                    <th className="px-6 py-4 text-right text-xs font-medium text-slate-400 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-700/50">
                                {usersList.map((user) => (
                                    <tr key={user.id} className="hover:bg-slate-700/30 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className="text-white font-medium">{user.name}</span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-slate-400 text-sm">
                                            {user.email}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={getRoleBadgeClass(user.role)}>{user.role}</span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-slate-400 text-sm">
                                            {user.departmentName || '—'}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right">
                                            <button
                                                onClick={() => handleEdit(user)}
                                                className="text-primary-400 hover:text-primary-300 mr-4"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                onClick={() => handleDelete(user.id)}
                                                className="text-red-400 hover:text-red-300"
                                            >
                                                Delete
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </main>
        </div>
    );
}
