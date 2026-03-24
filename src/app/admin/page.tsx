'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import styles from './page.module.css';

const ADMIN_KEY = 'admin123';

interface Test {
    testId: string;
    name: string;
    examName: string;
    language: string;
    isActive: boolean;
    duration: number;
    createdAt: string;
}

export default function AdminDashboard() {
    const [tests, setTests] = useState<Test[]>([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({ tests: 0, submissions: 0, access: 0 });

    useEffect(() => {
        fetchTests();
    }, []);

    async function fetchTests() {
        setLoading(true);
        const [testsRes, subsRes, accRes] = await Promise.all([
            fetch('/api/admin/tests', { headers: { 'x-admin-key': ADMIN_KEY } }),
            fetch('/api/admin/submissions', { headers: { 'x-admin-key': ADMIN_KEY } }),
            fetch('/api/admin/access', { headers: { 'x-admin-key': ADMIN_KEY } }),
        ]);
        const testsData = await testsRes.json();
        const subsData = await subsRes.json();
        const accData = await accRes.json();
        setTests(testsData.tests || []);
        setStats({
            tests: testsData.tests?.length || 0,
            submissions: subsData.submissions?.length || 0,
            access: accData.records?.length || 0,
        });
        setLoading(false);
    }

    async function deleteTest(testId: string) {
        if (!confirm('Delete this test?')) return;
        await fetch(`/api/admin/tests/${testId}`, { method: 'DELETE', headers: { 'x-admin-key': ADMIN_KEY } });
        fetchTests();
    }

    async function toggleActive(testId: string, current: boolean) {
        await fetch(`/api/admin/tests/${testId}`, {
            method: 'PUT',
            headers: { 'x-admin-key': ADMIN_KEY, 'Content-Type': 'application/json' },
            body: JSON.stringify({ isActive: !current }),
        });
        fetchTests();
    }

    return (
        <div className={styles.page}>
            <div className={styles.header}>
                <div>
                    <h1>Dashboard</h1>
                    <p className={styles.subtitle}>Manage your test platform</p>
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                    <Link href="/admin/users/new" className="btn btn-outline">Add Admin</Link>
                    <Link href="/admin/tests/new" className="btn btn-primary">+ New Test</Link>
                </div>
            </div>

            <div className="grid-3 mb-8">
                <div className="stat-card">
                    <div className="stat-number gradient-text">{stats.tests}</div>
                    <div className="stat-label">Total Tests</div>
                </div>
                <div className="stat-card">
                    <div className="stat-number gradient-text">{stats.submissions}</div>
                    <div className="stat-label">Total Submissions</div>
                </div>
                <div className="stat-card">
                    <div className="stat-number gradient-text">{stats.access}</div>
                    <div className="stat-label">Access Grants</div>
                </div>
            </div>

            <div className="glass-card">
                <div className={styles.tableHeader}>
                    <h2>All Tests</h2>
                </div>
                {loading ? (
                    <div className={styles.loadingCenter}><span className="spinner" /></div>
                ) : (
                    <table className="table">
                        <thead>
                            <tr>
                                <th>Test ID</th>
                                <th>Name</th>
                                <th>Exam</th>
                                <th>Language</th>
                                <th>Duration</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {tests.length === 0 && (
                                <tr><td colSpan={7} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No tests yet. Create one!</td></tr>
                            )}
                            {tests.map(test => (
                                <tr key={test.testId}>
                                    <td><code className={styles.testIdCode}>{test.testId}</code></td>
                                    <td style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{test.name}</td>
                                    <td>{test.examName}</td>
                                    <td>{test.language}</td>
                                    <td>{test.duration}m</td>
                                    <td>
                                        <span className={`badge ${test.isActive ? 'badge-nat' : 'badge-listen'}`}>
                                            {test.isActive ? 'Active' : 'Inactive'}
                                        </span>
                                    </td>
                                    <td>
                                        <div className="flex gap-2">
                                            <Link href={`/admin/tests/${test.testId}`} className="btn btn-outline btn-sm">Edit</Link>
                                            <button className="btn btn-outline btn-sm" onClick={() => toggleActive(test.testId, test.isActive)}>
                                                {test.isActive ? 'Deactivate' : 'Activate'}
                                            </button>
                                            <button className="btn btn-danger btn-sm" onClick={() => deleteTest(test.testId)}>Delete</button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}
