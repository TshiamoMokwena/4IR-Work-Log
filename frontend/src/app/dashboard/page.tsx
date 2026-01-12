'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import { getStoredUser, isAuthenticated } from '@/lib/auth';
import { logs, projects as projectsApi } from '@/lib/api';
import { User, Project, WorkLog } from '@/types';

export default function UserDashboard() {
    const router = useRouter();
    const [user, setUser] = useState<User | null>(null);
    const [projectsList, setProjectsList] = useState<Project[]>([]);
    const [myLogs, setMyLogs] = useState<WorkLog[]>([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [success, setSuccess] = useState('');
    const [error, setError] = useState('');

    const today = new Date().toISOString().split('T')[0];

    const [formData, setFormData] = useState({
        projectId: '',
        day: today,
        tasksWorkedOn: '',
        toolsUsed: '',
        output: '',
        proofLink: '',
        challenges: '',
        nextAction: '',
    });

    useEffect(() => {
        if (!isAuthenticated()) {
            router.push('/login');
            return;
        }

        const currentUser = getStoredUser();
        if (!currentUser) {
            router.push('/login');
            return;
        }

        if (currentUser.role === 'admin') {
            router.push('/admin');
            return;
        }
        if (currentUser.role === 'audit') {
            router.push('/audit');
            return;
        }

        setUser(currentUser);
        loadData();
    }, [router]);

    const loadData = async () => {
        try {
            const [projectsRes, logsRes] = await Promise.all([
                projectsApi.list(),
                logs.myLogs(),
            ]);
            setProjectsList(projectsRes.projects as Project[]);
            setMyLogs(logsRes.logs as WorkLog[]);
        } catch (err) {
            console.error('Failed to load data:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setSubmitting(true);

        try {
            await logs.create(formData);
            setSuccess('Work log submitted successfully!');
            setFormData({
                projectId: '',
                day: today,
                tasksWorkedOn: '',
                toolsUsed: '',
                output: '',
                proofLink: '',
                challenges: '',
                nextAction: '',
            });
            loadData();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to submit log');
        } finally {
            setSubmitting(false);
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
                {/* Header */}
                <div className="mb-8">
                    <h1 className="page-heading">Welcome back, {user?.name}!</h1>
                    <p className="text-slate-400 mt-2">Log your daily work activities</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Log Form */}
                    <div className="lg:col-span-2">
                        <div className="card p-6">
                            <h2 className="text-xl font-semibold text-white mb-6">Submit Daily Log</h2>

                            {success && (
                                <div className="mb-6 p-4 bg-green-500/10 border border-green-500/30 rounded-xl text-green-400 text-sm">
                                    {success}
                                </div>
                            )}

                            {error && (
                                <div className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm">
                                    {error}
                                </div>
                            )}

                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="label">Project *</label>
                                        <select
                                            className="select"
                                            value={formData.projectId}
                                            onChange={(e) => setFormData({ ...formData, projectId: e.target.value })}
                                            required
                                        >
                                            <option value="">Select a project</option>
                                            {projectsList.map((project) => (
                                                <option key={project.id} value={project.id}>
                                                    {project.name} ({project.departmentName})
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className="label">Date *</label>
                                        <input
                                            type="date"
                                            className="input"
                                            value={formData.day}
                                            onChange={(e) => setFormData({ ...formData, day: e.target.value })}
                                            required
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="label">Tasks Worked On *</label>
                                    <textarea
                                        className="textarea"
                                        rows={4}
                                        placeholder="Describe what you worked on today..."
                                        value={formData.tasksWorkedOn}
                                        onChange={(e) => setFormData({ ...formData, tasksWorkedOn: e.target.value })}
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="label">Tools Used</label>
                                    <input
                                        type="text"
                                        className="input"
                                        placeholder="e.g., VS Code, Figma, PostgreSQL..."
                                        value={formData.toolsUsed}
                                        onChange={(e) => setFormData({ ...formData, toolsUsed: e.target.value })}
                                    />
                                </div>

                                <div>
                                    <label className="label">Output / Deliverables</label>
                                    <textarea
                                        className="textarea"
                                        rows={2}
                                        placeholder="What did you produce or complete?"
                                        value={formData.output}
                                        onChange={(e) => setFormData({ ...formData, output: e.target.value })}
                                    />
                                </div>

                                <div>
                                    <label className="label">Proof Link</label>
                                    <input
                                        type="url"
                                        className="input"
                                        placeholder="https://github.com/..."
                                        value={formData.proofLink}
                                        onChange={(e) => setFormData({ ...formData, proofLink: e.target.value })}
                                    />
                                </div>

                                <div>
                                    <label className="label">Challenges Faced</label>
                                    <textarea
                                        className="textarea"
                                        rows={2}
                                        placeholder="Any blockers or difficulties?"
                                        value={formData.challenges}
                                        onChange={(e) => setFormData({ ...formData, challenges: e.target.value })}
                                    />
                                </div>

                                <div>
                                    <label className="label">Next Action</label>
                                    <textarea
                                        className="textarea"
                                        rows={2}
                                        placeholder="What will you work on next?"
                                        value={formData.nextAction}
                                        onChange={(e) => setFormData({ ...formData, nextAction: e.target.value })}
                                    />
                                </div>

                                <button type="submit" className="btn-primary w-full" disabled={submitting}>
                                    {submitting ? 'Submitting...' : 'Submit Log'}
                                </button>
                            </form>
                        </div>
                    </div>

                    {/* Recent Logs Sidebar */}
                    <div>
                        <div className="card p-6">
                            <h2 className="text-lg font-semibold text-white mb-4">Recent Logs</h2>

                            {myLogs.length === 0 ? (
                                <p className="text-slate-400 text-sm">No logs yet. Submit your first one!</p>
                            ) : (
                                <div className="space-y-4">
                                    {myLogs.slice(0, 5).map((log) => (
                                        <div key={log.id} className="p-4 bg-slate-700/30 rounded-xl">
                                            <div className="flex items-center justify-between mb-2">
                                                <span className="text-sm font-medium text-primary-400">{log.projectName}</span>
                                                <span className="text-xs text-slate-500">{log.day}</span>
                                            </div>
                                            <p className="text-sm text-slate-300 line-clamp-2">{log.tasksWorkedOn}</p>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
