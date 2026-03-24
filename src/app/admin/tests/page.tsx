'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import styles from '../page.module.css';

const ADMIN_KEY = 'admin123';
interface Test { testId: string; name: string; examName: string; language: string; isActive: boolean; duration: number; }

export default function AdminTestsPage() {
    const [tests, setTests] = useState<Test[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch('/api/admin/tests', { headers: { 'x-admin-key': ADMIN_KEY } })
            .then(r => r.json()).then(d => { setTests(d.tests || []); setLoading(false); });
    }, []);

    async function deleteTest(testId: string) {
        if (!confirm('Delete?')) return;
        await fetch(`/api/admin/tests/${testId}`, { method: 'DELETE', headers: { 'x-admin-key': ADMIN_KEY } });
        setTests(prev => prev.filter(t => t.testId !== testId));
    }

    return (
        <div className={styles.page}>
            <div className={styles.header}>
                <div><h1>All Tests</h1><p className={styles.subtitle}>Manage your tests</p></div>
                <Link href="/admin/tests/new" className="btn btn-primary">+ New Test</Link>
            </div>
            <div className="glass-card">
                {loading ? <div className={styles.loadingCenter}><span className="spinner" /></div> : (
                    <table className="table">
                        <thead><tr><th>Test ID</th><th>Name</th><th>Exam</th><th>Language</th><th>Duration</th><th>Status</th><th>Actions</th></tr></thead>
                        <tbody>
                            {tests.length === 0 && <tr><td colSpan={7} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No tests yet.</td></tr>}
                            {tests.map(t => (
                                <tr key={t.testId}>
                                    <td><code className={styles.testIdCode}>{t.testId}</code></td>
                                    <td style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{t.name}</td>
                                    <td>{t.examName}</td><td>{t.language}</td><td>{t.duration}m</td>
                                    <td><span className={`badge ${t.isActive ? 'badge-nat' : 'badge-listen'}`}>{t.isActive ? 'Active' : 'Inactive'}</span></td>
                                    <td><div className="flex gap-2">
                                        <Link href={`/admin/tests/${t.testId}`} className="btn btn-outline btn-sm">Edit</Link>
                                        <button className="btn btn-danger btn-sm" onClick={() => deleteTest(t.testId)}>Delete</button>
                                    </div></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}
