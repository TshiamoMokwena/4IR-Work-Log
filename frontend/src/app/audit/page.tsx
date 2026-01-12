'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import { getStoredUser, isAuthenticated } from '@/lib/auth';
import { logs, departments, projects as projectsApi } from '@/lib/api';
import { WorkLog, Department, Project } from '@/types';

export default function AuditDashboard() {
    const router = useRouter();
    const [allLogs, setAllLogs] = useState<WorkLog[]>([]);
    const [departmentsList, setDepartmentsList] = useState<Department[]>([]);
    const [projectsList, setProjectsList] = useState<Project[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedLog, setSelectedLog] = useState<WorkLog | null>(null);

    const [filters, setFilters] = useState({
        department_id: '',
        project_id: '',
        start_date: '',
        end_date: '',
    });

    useEffect(() => {
        if (!isAuthenticated()) {
            router.push('/login');
            return;
        }

        const user = getStoredUser();
        if (!user || !['admin', 'audit'].includes(user.role)) {
            router.push('/');
            return;
        }

        loadInitialData();
    }, [router]);

    const loadInitialData = async () => {
        try {
            const [logsRes, deptRes, projRes] = await Promise.all([
                logs.list(),
                departments.list(),
                projectsApi.list(),
            ]);
            setAllLogs(logsRes.logs as WorkLog[]);
            setDepartmentsList(deptRes.departments as Department[]);
            setProjectsList(projRes.projects as Project[]);
        } catch (err) {
            console.error('Failed to load data:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleFilter = async () => {
        setLoading(true);
        try {
            const activeFilters: Record<string, string> = {};
            Object.entries(filters).forEach(([key, value]) => {
                if (value) activeFilters[key] = value;
            });

            const res = await logs.list(activeFilters);
            setAllLogs(res.logs as WorkLog[]);
        } catch (err) {
            console.error('Failed to filter logs:', err);
        } finally {
            setLoading(false);
        }
    };

    const clearFilters = () => {
        setFilters({
            department_id: '',
            project_id: '',
            start_date: '',
            end_date: '',
        });
        loadInitialData();
    };

    if (loading && allLogs.length === 0) {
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
                    <h1 className="page-heading">Audit Dashboard</h1>
                    <p className="text-slate-400 mt-2">View and filter all work logs across the organization</p>
                </div>

                {/* Filters */}
                <div className="card p-6 mb-8">
                    <h2 className="text-lg font-semibold text-white mb-4">Filters</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                        <div>
                            <label className="label">Department</label>
                            <select
                                className="select"
                                value={filters.department_id}
                                onChange={(e) => setFilters({ ...filters, department_id: e.target.value })}
                            >
                                <option value="">All departments</option>
                                {departmentsList.map((dept) => (
                                    <option key={dept.id} value={dept.id}>{dept.name}</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="label">Project</label>
                            <select
                                className="select"
                                value={filters.project_id}
                                onChange={(e) => setFilters({ ...filters, project_id: e.target.value })}
                            >
                                <option value="">All projects</option>
                                {projectsList.map((proj) => (
                                    <option key={proj.id} value={proj.id}>{proj.name}</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="label">Start Date</label>
                            <input
                                type="date"
                                className="input"
                                value={filters.start_date}
                                onChange={(e) => setFilters({ ...filters, start_date: e.target.value })}
                            />
                        </div>

                        <div>
                            <label className="label">End Date</label>
                            <input
                                type="date"
                                className="input"
                                value={filters.end_date}
                                onChange={(e) => setFilters({ ...filters, end_date: e.target.value })}
                            />
                        </div>

                        <div className="flex items-end gap-2">
                            <button onClick={handleFilter} className="btn-primary flex-1">
                                Filter
                            </button>
                            <button onClick={clearFilters} className="btn-secondary">
                                Clear
                            </button>
                        </div>
                    </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                    <div className="card p-4">
                        <p className="text-slate-400 text-sm">Total Logs</p>
                        <p className="text-3xl font-bold text-white">{allLogs.length}</p>
                    </div>
                    <div className="card p-4">
                        <p className="text-slate-400 text-sm">Unique Users</p>
                        <p className="text-3xl font-bold text-white">
                            {new Set(allLogs.map(l => l.userId)).size}
                        </p>
                    </div>
                    <div className="card p-4">
                        <p className="text-slate-400 text-sm">Active Projects</p>
                        <p className="text-3xl font-bold text-white">
                            {new Set(allLogs.map(l => l.projectId)).size}
                        </p>
                    </div>
                </div>

                {/* Logs Table */}
                {allLogs.length === 0 ? (
                    <div className="card p-12 text-center">
                        <svg className="w-16 h-16 mx-auto text-slate-600 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        <h3 className="text-xl font-medium text-white mb-2">No logs found</h3>
                        <p className="text-slate-400">Try adjusting your filters or wait for users to submit logs.</p>
                    </div>
                ) : (
                    <div className="card overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b border-slate-700">
                                        <th className="px-4 py-4 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">Date</th>
                                        <th className="px-4 py-4 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">User</th>
                                        <th className="px-4 py-4 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">Project</th>
                                        <th className="px-4 py-4 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">Tasks</th>
                                        <th className="px-4 py-4 text-right text-xs font-medium text-slate-400 uppercase tracking-wider">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-700/50">
                                    {allLogs.map((log) => (
                                        <tr key={log.id} className="hover:bg-slate-700/30 transition-colors">
                                            <td className="px-4 py-4 whitespace-nowrap text-sm text-slate-300">
                                                {log.day}
                                            </td>
                                            <td className="px-4 py-4 whitespace-nowrap">
                                                <div>
                                                    <p className="text-white text-sm font-medium">{log.userName}</p>
                                                    <p className="text-slate-500 text-xs">{log.userEmail}</p>
                                                </div>
                                            </td>
                                            <td className="px-4 py-4 whitespace-nowrap">
                                                <span className="badge badge-user">{log.projectName}</span>
                                                <p className="text-slate-500 text-xs mt-1">{log.departmentName}</p>
                                            </td>
                                            <td className="px-4 py-4">
                                                <p className="text-slate-300 text-sm line-clamp-2 max-w-md">
                                                    {log.tasksWorkedOn}
                                                </p>
                                            </td>
                                            <td className="px-4 py-4 whitespace-nowrap text-right">
                                                <button
                                                    onClick={() => setSelectedLog(log)}
                                                    className="text-primary-400 hover:text-primary-300 text-sm"
                                                >
                                                    View Details
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* Log Detail Modal */}
                {selectedLog && (
                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setSelectedLog(null)}>
                        <div className="card p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-slide-up" onClick={(e) => e.stopPropagation()}>
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-xl font-semibold text-white">Log Details</h2>
                                <button
                                    onClick={() => setSelectedLog(null)}
                                    className="text-slate-400 hover:text-white"
                                >
                                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </div>

                            <div className="flex flex-wrap items-center gap-3 mb-6">
                                <span className="badge badge-user">{selectedLog.projectName}</span>
                                <span className="text-slate-400 text-sm">{selectedLog.departmentName}</span>
                                <span className="text-slate-500 text-sm ml-auto">{selectedLog.day}</span>
                            </div>

                            <div className="mb-4 p-4 bg-slate-700/30 rounded-xl">
                                <p className="text-white font-medium">{selectedLog.userName}</p>
                                <p className="text-slate-400 text-sm">{selectedLog.userEmail}</p>
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <h4 className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-2">Tasks Worked On</h4>
                                    <p className="text-slate-200">{selectedLog.tasksWorkedOn}</p>
                                </div>

                                {selectedLog.toolsUsed && (
                                    <div>
                                        <h4 className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-2">Tools Used</h4>
                                        <p className="text-slate-300">{selectedLog.toolsUsed}</p>
                                    </div>
                                )}

                                {selectedLog.output && (
                                    <div>
                                        <h4 className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-2">Output / Deliverables</h4>
                                        <p className="text-slate-300">{selectedLog.output}</p>
                                    </div>
                                )}

                                {selectedLog.proofLink && (
                                    <div>
                                        <h4 className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-2">Proof Link</h4>
                                        <a href={selectedLog.proofLink} target="_blank" rel="noopener noreferrer" className="text-primary-400 hover:text-primary-300 break-all">
                                            {selectedLog.proofLink}
                                        </a>
                                    </div>
                                )}

                                {selectedLog.challenges && (
                                    <div>
                                        <h4 className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-2">Challenges</h4>
                                        <p className="text-slate-300">{selectedLog.challenges}</p>
                                    </div>
                                )}

                                {selectedLog.nextAction && (
                                    <div>
                                        <h4 className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-2">Next Action</h4>
                                        <p className="text-slate-300">{selectedLog.nextAction}</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}
