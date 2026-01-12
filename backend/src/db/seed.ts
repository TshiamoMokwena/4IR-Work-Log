/**
 * 4IR Work Log - Database Seed Script
 * 
 * Populates the database with sample data for testing
 * Run with: npm run db:seed
 */

import bcrypt from 'bcryptjs';
import { db, departments, users, projects, logs } from './index.js';

async function seed() {
    console.log('🌱 Starting database seed...\n');

    try {
        // ============================================
        // 1. CREATE DEPARTMENTS
        // ============================================
        console.log('📁 Creating departments...');

        const [engineering, marketing, operations] = await db.insert(departments).values([
            { name: 'Engineering' },
            { name: 'Marketing' },
            { name: 'Operations' },
        ]).returning();

        console.log(`   ✅ Created: ${engineering.name}, ${marketing.name}, ${operations.name}\n`);

        // ============================================
        // 2. CREATE USERS
        // ============================================
        console.log('👥 Creating users...');

        const hashedPassword = await bcrypt.hash('password123', 10);

        const [adminUser, user1, user2, auditUser] = await db.insert(users).values([
            {
                name: 'Admin User',
                email: 'admin@4ir.com',
                password: hashedPassword,
                role: 'admin',
                departmentId: engineering.id,
            },
            {
                name: 'John Developer',
                email: 'john@4ir.com',
                password: hashedPassword,
                role: 'user',
                departmentId: engineering.id,
            },
            {
                name: 'Sarah Marketer',
                email: 'sarah@4ir.com',
                password: hashedPassword,
                role: 'user',
                departmentId: marketing.id,
            },
            {
                name: 'Audit Manager',
                email: 'audit@4ir.com',
                password: hashedPassword,
                role: 'audit',
                departmentId: null,
            },
        ]).returning();

        console.log(`   ✅ Created: ${adminUser.name} (admin)`);
        console.log(`   ✅ Created: ${user1.name} (user)`);
        console.log(`   ✅ Created: ${user2.name} (user)`);
        console.log(`   ✅ Created: ${auditUser.name} (audit)\n`);

        // ============================================
        // 3. CREATE PROJECTS
        // ============================================
        console.log('📋 Creating projects...');

        const [project1, project2, project3] = await db.insert(projects).values([
            { name: 'Backend API Development', departmentId: engineering.id },
            { name: 'Mobile App v2.0', departmentId: engineering.id },
            { name: 'Q1 Marketing Campaign', departmentId: marketing.id },
        ]).returning();

        console.log(`   ✅ Created: ${project1.name}`);
        console.log(`   ✅ Created: ${project2.name}`);
        console.log(`   ✅ Created: ${project3.name}\n`);

        // ============================================
        // 4. CREATE SAMPLE LOGS
        // ============================================
        console.log('📝 Creating sample work logs...');

        const today = new Date().toISOString().split('T')[0];
        const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

        await db.insert(logs).values([
            {
                userId: user1.id,
                projectId: project1.id,
                day: today,
                tasksWorkedOn: 'Implemented user authentication API endpoints with JWT tokens. Set up middleware for role-based access control.',
                toolsUsed: 'Node.js, Express, Drizzle ORM, PostgreSQL',
                output: 'Complete auth module with login, register, and protected routes',
                proofLink: 'https://github.com/company/project/pull/42',
                challenges: 'Had some issues with token refresh logic, resolved by implementing sliding window approach',
                nextAction: 'Start working on the logs CRUD endpoints',
            },
            {
                userId: user1.id,
                projectId: project1.id,
                day: yesterday,
                tasksWorkedOn: 'Set up project structure, configured database connection, designed schema',
                toolsUsed: 'TypeScript, Drizzle ORM, Neon PostgreSQL',
                output: 'Project scaffolding complete with all dependencies installed',
                proofLink: 'https://github.com/company/project/commit/abc123',
                challenges: 'None',
                nextAction: 'Implement authentication endpoints',
            },
            {
                userId: user2.id,
                projectId: project3.id,
                day: today,
                tasksWorkedOn: 'Created social media content calendar for Q1. Designed 3 campaign banners.',
                toolsUsed: 'Figma, Canva, Google Sheets',
                output: '12 scheduled posts and 3 banner designs',
                proofLink: 'https://drive.google.com/folder/xyz',
                challenges: 'Waiting for brand guidelines update from design team',
                nextAction: 'Review analytics from last campaign and adjust strategy',
            },
        ]);

        console.log('   ✅ Created 3 sample work logs\n');

        // ============================================
        // SUMMARY
        // ============================================
        console.log('═══════════════════════════════════════════════');
        console.log('✅ Database seeded successfully!\n');
        console.log('📧 Test accounts (all passwords: "password123"):');
        console.log('   • admin@4ir.com   (Admin)');
        console.log('   • john@4ir.com    (User - Engineering)');
        console.log('   • sarah@4ir.com   (User - Marketing)');
        console.log('   • audit@4ir.com   (Audit)');
        console.log('═══════════════════════════════════════════════\n');

    } catch (error) {
        console.error('❌ Seed failed:', error);
        process.exit(1);
    }

    process.exit(0);
}

seed();
