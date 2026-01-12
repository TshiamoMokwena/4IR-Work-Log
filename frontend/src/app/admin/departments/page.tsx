'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import { getStoredUser, isAuthenticated } from '@/lib/auth';
import { departments } from '@/lib/api';
import { Department } from '@/types';

export default function DepartmentsPage() {
    const router = useRouter();
    const [departmentsList, setDepartmentsList] = useState<Department[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({ name: '' });
    const [editingId, setEditingId] = useState<string | null>(null);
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

        loadDepartments();
    }, [router]);

    const loadDepartments = async () => {
        try {
            const res = await departments.list();
            setDepartmentsList(res.departments as Department[]);
        } catch (err) {
            console.error('Failed to load departments:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSubmitting(true);

        try {
            if (editingId) {
                await departments.update(editingId, formData.name);
            } else {
                await departments.create(formData.name);
            }
            setShowForm(false);
            setFormData({ name: '' });
            setEditingId(null);
            loadDepartments();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Operation failed');
        } finally {
            setSubmitting(false);
        }
    };

    const handleEdit = (dept: Department) => {
        setFormData({ name: dept.name });
        setEditingId(dept.id);
        setShowForm(true);
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this department? This will also delete all associated projects.')) {
            return;
        }

        try {
            await departments.delete(id);
            loadDepartments();
        } catch (err) {
            alert(err instanceof Error ? err.message : 'Failed to delete');
        }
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
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="page-heading">Departments</h1>
                        <p className="text-slate-400 mt-2">Manage organization departments</p>
                    </div>
                    <button
                        onClick={() => {
                            setShowForm(true);
                            setEditingId(null);
                            setFormData({ name: '' });
                        }}
                        className="btn-primary"
                    >
                        <svg className="w-5 h-5 mr-2 inline" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                        Add Department
                    </button>
                </div>

                {/* Form Modal */}
                {showForm && (
                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                        <div className="card p-6 w-full max-w-md animate-slide-up">
                            <h2 className="text-xl font-semibold text-white mb-6">
                                {editingId ? 'Edit Department' : 'Add Department'}
                            </h2>

                            {error && (
                                <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm">
                                    {error}
                                </div>
                            )}

                            <form onSubmit={handleSubmit}>
                                <div className="mb-6">
                                    <label className="label">Department Name</label>
                                    <input
                                        type="text"
                                        className="input"
                                        placeholder="e.g., Engineering"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ name: e.target.value })}
                                        required
                                    />
                                </div>

                                <div className="flex gap-3">
                                    <button type="submit" className="btn-primary flex-1" disabled={submitting}>
                                        {submitting ? 'Saving...' : editingId ? 'Update' : 'Create'}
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

                {/* Departments List */}
                {departmentsList.length === 0 ? (
                    <div className="card p-12 text-center">
                        <svg className="w-16 h-16 mx-auto text-slate-600 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                        </svg>
                        <h3 className="text-xl font-medium text-white mb-2">No departments yet</h3>
                        <p className="text-slate-400">Create your first department to get started.</p>
                    </div>
                ) : (
                    <div className="card overflow-hidden">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-slate-700">
                                    <th className="px-6 py-4 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">Name</th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">Created</th>
                                    <th className="px-6 py-4 text-right text-xs font-medium text-slate-400 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-700/50">
                                {departmentsList.map((dept) => (
                                    <tr key={dept.id} className="hover:bg-slate-700/30 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className="text-white font-medium">{dept.name}</span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-slate-400 text-sm">
                                            {new Date(dept.createdAt).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right">
                                            <button
                                                onClick={() => handleEdit(dept)}
                                                className="text-primary-400 hover:text-primary-300 mr-4"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                onClick={() => handleDelete(dept.id)}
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
