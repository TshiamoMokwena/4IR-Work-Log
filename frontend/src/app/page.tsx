'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getStoredUser, isAuthenticated } from '@/lib/auth';

export default function Home() {
    const router = useRouter();

    useEffect(() => {
        if (!isAuthenticated()) {
            router.push('/login');
            return;
        }

        const user = getStoredUser();
        if (!user) {
            router.push('/login');
            return;
        }

        // Redirect based on role
        switch (user.role) {
            case 'admin':
                router.push('/admin');
                break;
            case 'audit':
                router.push('/audit');
                break;
            default:
                router.push('/dashboard');
        }
    }, [router]);

    return (
        <div className="min-h-screen flex items-center justify-center">
            <div className="animate-pulse">
                <div className="w-16 h-16 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
            </div>
        </div>
    );
}
