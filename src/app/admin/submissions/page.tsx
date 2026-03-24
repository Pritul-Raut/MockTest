'use client';
import { useEffect, useState } from 'react';
import styles from './page.module.css';

const ADMIN_KEY = 'admin123';

interface Submission {
    _id: string;
    userId: string;
    testId: string;
    score: number;
    totalMarks: number;
    percentage: number;
    timeTakenSeconds: number;
    submittedAt: string;
}

export default function SubmissionsPage() {
    const [subs, setSubs] = useState<Submission[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState({ userId: '', testId: '' });

    useEffect(() => { fetchSubs(); }, []);

    async function fetchSubs() {
        setLoading(true);
        const params = new URLSearchParams();
        if (filter.userId) params.set('userId', filter.userId);
        if (filter.testId) params.set('testId', filter.testId);
        const res = await fetch(`/api/admin/submissions?${params}`, { headers: { 'x-admin-key': ADMIN_KEY } });
        const data = await res.json();
        setSubs(data.submissions || []);
        setLoading(false);
    }

    function formatTime(s: number) {
        const m = Math.floor(s / 60); const sec = s % 60;
        return `${m}m ${sec}s`;
    }

    return (
        <div className={styles.page}>
            <div className="flex justify-between items-center mb-6">
                <div><h1>Submissions</h1><p className={styles.subtitle}>All test submissions</p></div>
            </div>

            {/* Filter Bar */}
            <div className={`glass-card ${styles.filterBar}`}>
                <input className="input" style={{ maxWidth: 240 }} placeholder="Filter by User ID" value={filter.userId} onChange={e => setFilter(p => ({ ...p, userId: e.target.value }))} />
                <input className="input" style={{ maxWidth: 240 }} placeholder="Filter by Test ID" value={filter.testId} onChange={e => setFilter(p => ({ ...p, testId: e.target.value }))} />
                <button className="btn btn-primary" onClick={fetchSubs}>Search</button>
                <button className="btn btn-outline" onClick={() => { setFilter({ userId: '', testId: '' }); fetchSubs(); }}>Clear</button>
            </div>

            <div className="glass-card">
                {loading ? <div style={{ display: 'flex', justifyContent: 'center', padding: 40 }}><span className="spinner" /></div> : (
                    <table className="table">
                        <thead>
                            <tr><th>User ID</th><th>Test ID</th><th>Score</th><th>%</th><th>Time</th><th>Submitted</th></tr>
                        </thead>
                        <tbody>
                            {subs.length === 0 && <tr><td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No submissions found</td></tr>}
                            {subs.map(s => (
                                <tr key={s._id}>
                                    <td style={{ fontFamily: 'monospace', color: 'var(--text-accent)' }}>{s.userId}</td>
                                    <td style={{ fontFamily: 'monospace', fontSize: '0.85rem' }}>{s.testId}</td>
                                    <td style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{s.score} / {s.totalMarks}</td>
                                    <td>
                                        <span className={`badge ${s.percentage >= 60 ? 'badge-nat' : 'badge-listen'}`}>{s.percentage}%</span>
                                    </td>
                                    <td style={{ fontSize: '0.85rem' }}>{formatTime(s.timeTakenSeconds)}</td>
                                    <td style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{new Date(s.submittedAt).toLocaleString()}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}
