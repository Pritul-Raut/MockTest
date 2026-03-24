'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import styles from './page.module.css';

export default function EntryPage() {
  const router = useRouter();
  const [userId, setUserId] = useState('');
  const [testId, setTestId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!userId.trim() || !testId.trim()) { setError('Both User ID and Test ID are required.'); return; }
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/test/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: userId.trim(), testId: testId.trim() }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || 'Access denied.'); return; }
      router.push(`/test/${testId.trim()}?userId=${encodeURIComponent(userId.trim())}`);
    } catch {
      setError('Connection error. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={styles.root}>
      <div className={styles.bg} />
      <div className={styles.orb1} />
      <div className={styles.orb2} />

      <div className={styles.center}>
        <div className={styles.logo}>
          <span className={styles.logoIcon}>⚡</span>
          <span className="gradient-text">ExamForge</span>
        </div>

        <div className={`glass-card ${styles.card}`}>
          <h1 className={styles.title}>Start Your Test</h1>
          <p className={styles.subtitle}>Enter your credentials to access your assigned test</p>

          <form onSubmit={handleSubmit} className={styles.form}>
            <div className="form-group">
              <label className="form-label">User ID</label>
              <input
                className="input"
                value={userId}
                onChange={e => setUserId(e.target.value)}
                placeholder="Enter your User ID"
                autoFocus
              />
            </div>
            <div className="form-group">
              <label className="form-label">Test ID</label>
              <input
                className="input"
                value={testId}
                onChange={e => setTestId(e.target.value)}
                placeholder="Enter your Test ID"
              />
            </div>

            {error && (
              <div className={styles.errorBox}>
                <span>⚠️</span> {error}
              </div>
            )}

            <button className={`btn btn-primary btn-lg ${styles.submitBtn}`} type="submit" disabled={loading}>
              {loading ? <span className="spinner" style={{ width: 20, height: 20 }} /> : '→'}
              {loading ? 'Verifying...' : 'Enter Test'}
            </button>
          </form>
        </div>

        <p className={styles.footer}>
          Are you an admin?{' '}
          <a href="/admin" className={styles.adminLink}>Admin Panel →</a>
        </p>
      </div>
    </div>
  );
}
