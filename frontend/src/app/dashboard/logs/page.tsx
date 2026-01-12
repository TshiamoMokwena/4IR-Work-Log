'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import { getStoredUser, isAuthenticated } from '@/lib/auth';
import { logs } from '@/lib/api';
import { WorkLog } from '@/types';

export default function MyLogsPage() {
    const router = useRouter();
    const [myLogs, setMyLogs] = useState<WorkLog[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!isAuthenticated()) {
            router.push('/login');
            return;
        }

        const user = getStoredUser();
        if (user?.role !== 'user') {
            router.push('/');
            return;
        }

        loadLogs();
    }, [router]);

    const loadLogs = async () => {
        try {
            const res = await logs.myLogs();
            setMyLogs(res.logs as WorkLog[]);
        } catch (err) {
            console.error('Failed to load logs:', err);
        } finally {
            setLoading(false);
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
                <div className="mb-8">
                    <h1 className="page-heading">My Work Logs</h1>
                    <p className="text-slate-400 mt-2">View all your submitted work logs</p>
                </div>

                {myLogs.length === 0 ? (
                    <div className="card p-12 text-center">
                        <svg className="w-16 h-16 mx-auto text-slate-600 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        <h3 className="text-xl font-medium text-white mb-2">No logs yet</h3>
                        <p className="text-slate-400">Start by submitting your first daily work log.</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {myLogs.map((log) => (
                            <div key={log.id} className="card p-6 animate-fade-in">
                                <div className="flex flex-wrap items-center gap-4 mb-4">
                                    <span className="badge badge-user">{log.projectName}</span>
                                    <span className="text-sm text-slate-400">{log.departmentName}</span>
                                    <span className="text-sm text-slate-500 ml-auto">{log.day}</span>
                                </div>

                                <div className="space-y-4">
                                    <div>
                                        <h4 className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">Tasks Worked On</h4>
                                        <p className="text-slate-200">{log.tasksWorkedOn}</p>
                                    </div>

                                    {log.toolsUsed && (
                                        <div>
                                            <h4 className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">Tools Used</h4>
                                            <p className="text-slate-300">{log.toolsUsed}</p>
                                        </div>
                                    )}

                                    {log.output && (
                                        <div>
                                            <h4 className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">Output</h4>
                                            <p className="text-slate-300">{log.output}</p>
                                        </div>
                                    )}

                                    {log.proofLink && (
                                        <div>
                                            <h4 className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">Proof</h4>
                                            <a href={log.proofLink} target="_blank" rel="noopener noreferrer" className="text-primary-400 hover:text-primary-300">
                                                {log.proofLink}
                                            </a>
                                        </div>
                                    )}

                                    {log.challenges && (
                                        <div>
                                            <h4 className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">Challenges</h4>
                                            <p className="text-slate-300">{log.challenges}</p>
                                        </div>
                                    )}

                                    {log.nextAction && (
                                        <div>
                                            <h4 className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">Next Action</h4>
                                            <p className="text-slate-300">{log.nextAction}</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
}
