'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import styles from './page.module.css';

const ADMIN_KEY = 'admin123';

const LANGUAGES = ['English', 'Hindi', 'Telugu', 'Tamil', 'Kannada', 'Malayalam', 'Bengali', 'Marathi', 'Gujarati'];

export default function NewTestPage() {
    const router = useRouter();
    const [form, setForm] = useState({ name: '', description: '', language: 'English', examName: '', duration: 60, price: 0, currency: 'INR', testType: 'mock' });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (!form.name || !form.examName) { setError('Name and Exam Name are required.'); return; }
        setLoading(true);
        setError('');
        const res = await fetch('/api/admin/tests', {
            method: 'POST',
            headers: { 'x-admin-key': ADMIN_KEY, 'Content-Type': 'application/json' },
            body: JSON.stringify(form),
        });
        const data = await res.json();
        if (!res.ok) { setError(data.error || 'Failed to create test.'); setLoading(false); return; }
        router.push(`/admin/tests/${data.test.testId}`);
    }

    return (
        <div className={styles.page}>
            <div className={styles.header}>
                <div>
                    <Link href="/admin" className={styles.back}>← Back to Dashboard</Link>
                    <h1 className="mt-4">Create New Test</h1>
                </div>
            </div>

            <div className={`glass-card ${styles.card}`}>
                <form onSubmit={handleSubmit}>
                    <div className="grid-2">
                        <div className="form-group">
                            <label className="form-label">Test Name *</label>
                            <input className="input" placeholder="e.g. General Aptitude Test" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Exam Name *</label>
                            <input className="input" placeholder="e.g. GATE 2025, UPSC, CAT" value={form.examName} onChange={e => setForm(p => ({ ...p, examName: e.target.value }))} />
                        </div>
                    </div>
                    <div className="form-group">
                        <label className="form-label">Description</label>
                        <textarea className="textarea" placeholder="Brief description of this test..." value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} />
                    </div>
                    <div className="grid-2">
                        <div className="form-group">
                            <label className="form-label">Language</label>
                            <select className="select" value={form.language} onChange={e => setForm(p => ({ ...p, language: e.target.value }))}>
                                {LANGUAGES.map(l => <option key={l} value={l}>{l}</option>)}
                            </select>
                        </div>
                        <div className="form-group">
                            <label className="form-label">Duration (minutes)</label>
                            <input className="input" type="number" min={5} max={300} value={form.duration} onChange={e => setForm(p => ({ ...p, duration: Number(e.target.value) }))} />
                        </div>
                    </div>
                    <div className="grid-2">
                        <div className="form-group">
                            <label className="form-label">Price (0 = Free)</label>
                            <input className="input" type="number" min={0} value={form.price} onChange={e => setForm(p => ({ ...p, price: Number(e.target.value) }))} />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Currency</label>
                            <select className="select" value={form.currency} onChange={e => setForm(p => ({ ...p, currency: e.target.value }))}>
                                <option value="INR">INR</option>
                                <option value="USD">USD</option>
                                <option value="EUR">EUR</option>
                            </select>
                        </div>
                    </div>
                    <div className="form-group">
                        <label className="form-label">Test Type</label>
                        <select className="select" value={form.testType} onChange={e => setForm(p => ({ ...p, testType: e.target.value }))}>
                            <option value="mock">Mock (Allows multiple attempts)</option>
                            <option value="exam">Exam (Only one attempt allowed)</option>
                        </select>
                    </div>

                    <div className={styles.noteBox}>
                        <span>ℹ️</span> A unique Test ID will be automatically generated after creation.
                    </div>

                    {error && <div className={styles.errorBox}>{error}</div>}

                    <div className="flex gap-3 mt-4">
                        <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
                            {loading ? <span className="spinner" style={{ width: 18, height: 18 }} /> : '✨'}
                            {loading ? 'Creating...' : 'Create Test'}
                        </button>
                        <Link href="/admin" className="btn btn-outline btn-lg">Cancel</Link>
                    </div>
                </form>
            </div>
        </div>
    );
}
