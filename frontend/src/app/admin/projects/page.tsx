'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import { getStoredUser, isAuthenticated } from '@/lib/auth';
import { projects, departments } from '@/lib/api';
import { Project, Department } from '@/types';

export default function ProjectsPage() {
    const router = useRouter();
    const [projectsList, setProjectsList] = useState<Project[]>([]);
    const [departmentsList, setDepartmentsList] = useState<Department[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({ name: '', departmentId: '' });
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

        loadData();
    }, [router]);

    const loadData = async () => {
        try {
            const [projRes, deptRes] = await Promise.all([
                projects.list(),
                departments.list(),
            ]);
            setProjectsList(projRes.projects as Project[]);
            setDepartmentsList(deptRes.departments as Department[]);
        } catch (err) {
            console.error('Failed to load data:', err);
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
                await projects.update(editingId, formData.name, formData.departmentId);
            } else {
                await projects.create(formData.name, formData.departmentId);
            }
            setShowForm(false);
            setFormData({ name: '', departmentId: '' });
            setEditingId(null);
            loadData();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Operation failed');
        } finally {
            setSubmitting(false);
        }
    };

    const handleEdit = (project: Project) => {
        setFormData({ name: project.name, departmentId: project.departmentId });
        setEditingId(project.id);
        setShowForm(true);
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this project? This will also delete all associated logs.')) {
            return;
        }

        try {
            await projects.delete(id);
            loadData();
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
                        <h1 className="page-heading">Projects</h1>
                        <p className="text-slate-400 mt-2">Manage projects across departments</p>
                    </div>
                    <button
                        onClick={() => {
                            setShowForm(true);
                            setEditingId(null);
                            setFormData({ name: '', departmentId: '' });
                        }}
                        className="btn-primary"
                        disabled={departmentsList.length === 0}
                    >
                        <svg className="w-5 h-5 mr-2 inline" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                        Add Project
                    </button>
                </div>

                {departmentsList.length === 0 && (
                    <div className="mb-6 p-4 bg-amber-500/10 border border-amber-500/30 rounded-xl text-amber-400 text-sm">
                        Create a department first before adding projects.
                    </div>
                )}

                {/* Form Modal */}
                {showForm && (
                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                        <div className="card p-6 w-full max-w-md animate-slide-up">
                            <h2 className="text-xl font-semibold text-white mb-6">
                                {editingId ? 'Edit Project' : 'Add Project'}
                            </h2>

                            {error && (
                                <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm">
                                    {error}
                                </div>
                            )}

                            <form onSubmit={handleSubmit}>
                                <div className="mb-4">
                                    <label className="label">Project Name</label>
                                    <input
                                        type="text"
                                        className="input"
                                        placeholder="e.g., Mobile App v2.0"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        required
                                    />
                                </div>

                                <div className="mb-6">
                                    <label className="label">Department</label>
                                    <select
                                        className="select"
                                        value={formData.departmentId}
                                        onChange={(e) => setFormData({ ...formData, departmentId: e.target.value })}
                                        required
                                    >
                                        <option value="">Select a department</option>
                                        {departmentsList.map((dept) => (
                                            <option key={dept.id} value={dept.id}>
                                                {dept.name}
                                            </option>
                                        ))}
                                    </select>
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

                {/* Projects List */}
                {projectsList.length === 0 ? (
                    <div className="card p-12 text-center">
                        <svg className="w-16 h-16 mx-auto text-slate-600 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
                        </svg>
                        <h3 className="text-xl font-medium text-white mb-2">No projects yet</h3>
                        <p className="text-slate-400">Create your first project to get started.</p>
                    </div>
                ) : (
                    <div className="card overflow-hidden">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-slate-700">
                                    <th className="px-6 py-4 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">Name</th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">Department</th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">Created</th>
                                    <th className="px-6 py-4 text-right text-xs font-medium text-slate-400 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-700/50">
                                {projectsList.map((project) => (
                                    <tr key={project.id} className="hover:bg-slate-700/30 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className="text-white font-medium">{project.name}</span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className="badge badge-user">{project.departmentName}</span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-slate-400 text-sm">
                                            {new Date(project.createdAt).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right">
                                            <button
                                                onClick={() => handleEdit(project)}
                                                className="text-primary-400 hover:text-primary-300 mr-4"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                onClick={() => handleDelete(project.id)}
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
