'use client';
import { useEffect, useState } from 'react';
import styles from './page.module.css';

const ADMIN_KEY = 'admin123';

interface AccessRecord {
    userId: string;
    testId: string;
    status: string;
    createdAt: string;
}

interface Test { testId: string; name: string; }

export default function AccessPage() {
    const [records, setRecords] = useState<AccessRecord[]>([]);
    const [tests, setTests] = useState<Test[]>([]);
    const [userId, setUserId] = useState('');
    const [testId, setTestId] = useState('');
    const [loading, setLoading] = useState(true);
    const [adding, setAdding] = useState(false);
    const [msg, setMsg] = useState('');

    useEffect(() => { fetchAll(); }, []);

    async function fetchAll() {
        setLoading(true);
        const [accRes, testsRes] = await Promise.all([
            fetch('/api/admin/access', { headers: { 'x-admin-key': ADMIN_KEY } }),
            fetch('/api/admin/tests', { headers: { 'x-admin-key': ADMIN_KEY } }),
        ]);
        const accData = await accRes.json();
        const testsData = await testsRes.json();
        setRecords(accData.records || []);
        setTests(testsData.tests || []);
        setLoading(false);
    }

    async function grantAccess(e: React.FormEvent) {
        e.preventDefault();
        if (!userId || !testId) { setMsg('Fill both fields'); return; }
        setAdding(true);
        await fetch('/api/admin/access', {
            method: 'POST',
            headers: { 'x-admin-key': ADMIN_KEY, 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId, testId }),
        });
        setMsg('Access granted!');
        setUserId(''); setTestId('');
        setAdding(false);
        fetchAll();
        setTimeout(() => setMsg(''), 3000);
    }

    async function revokeAccess(uid: string, tid: string) {
        if (!confirm('Revoke access?')) return;
        await fetch('/api/admin/access', {
            method: 'DELETE',
            headers: { 'x-admin-key': ADMIN_KEY, 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId: uid, testId: tid }),
        });
        fetchAll();
    }

    const statusBadge = (s: string) => {
        const m: Record<string, string> = { pending: 'badge-write', 'in-progress': 'badge-msq', completed: 'badge-nat' };
        return m[s] || 'badge-mcq';
    };

    return (
        <div className={styles.page}>
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1>Access Control</h1>
                    <p className={styles.subtitle}>Assign users to tests</p>
                </div>
            </div>

            {/* Grant Form */}
            <div className={`glass-card ${styles.section}`}>
                <h3 className="mb-4">Grant Test Access</h3>
                <form onSubmit={grantAccess}>
                    <div className="grid-2">
                        <div className="form-group">
                            <label className="form-label">User ID (from external system)</label>
                            <input className="input" placeholder="e.g. user_abc123" value={userId} onChange={e => setUserId(e.target.value)} />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Test</label>
                            <select className="select" value={testId} onChange={e => setTestId(e.target.value)}>
                                <option value="">Select a test...</option>
                                {tests.map(t => <option key={t.testId} value={t.testId}>{t.name} ({t.testId})</option>)}
                            </select>
                        </div>
                    </div>
                    {msg && <div className={styles.msgBox}>{msg}</div>}
                    <button className="btn btn-primary" type="submit" disabled={adding}>
                        {adding ? 'Granting...' : '🔐 Grant Access'}
                    </button>
                </form>
            </div>

            {/* Records Table */}
            <div className="glass-card">
                <div style={{ padding: '20px 24px 0' }}><h3>Access Records ({records.length})</h3></div>
                {loading ? <div style={{ display: 'flex', justifyContent: 'center', padding: 40 }}><span className="spinner" /></div> : (
                    <table className="table">
                        <thead><tr><th>User ID</th><th>Test ID</th><th>Status</th><th>Granted</th><th>Actions</th></tr></thead>
                        <tbody>
                            {records.length === 0 && <tr><td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No access records yet</td></tr>}
                            {records.map((r, i) => (
                                <tr key={i}>
                                    <td style={{ fontFamily: 'monospace', color: 'var(--text-accent)' }}>{r.userId}</td>
                                    <td><span style={{ fontFamily: 'monospace', fontSize: '0.85rem' }}>{r.testId}</span></td>
                                    <td><span className={`badge ${statusBadge(r.status)}`}>{r.status}</span></td>
                                    <td style={{ fontSize: '0.8rem' }}>{new Date(r.createdAt).toLocaleDateString()}</td>
                                    <td>
                                        {r.status === 'pending' && (
                                            <button className="btn btn-danger btn-sm" onClick={() => revokeAccess(r.userId, r.testId)}>Revoke</button>
                                        )}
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
