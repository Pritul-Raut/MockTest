'use client';
import { useEffect, useState, use } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import styles from './page.module.css';

const ADMIN_KEY = 'admin123';
const Q_TYPES = ['MCQ', 'MSQ', 'NAT', 'WRITE', 'LISTEN', 'SPEECH'] as const;
type QType = typeof Q_TYPES[number];

interface Question {
    _id: string;
    type: QType;
    prompt: string;
    options?: string[];
    correctAnswer?: string | string[] | number;
    marks: number;
    audioUrl?: string;
}

interface Test {
    testId: string;
    name: string;
    description: string;
    language: string;
    examName: string;
    duration: number;
    isActive: boolean;
    questions: Question[];
}

function badgeClass(t: QType) {
    const m: Record<QType, string> = { MCQ: 'badge-mcq', MSQ: 'badge-msq', NAT: 'badge-nat', WRITE: 'badge-write', LISTEN: 'badge-listen', SPEECH: 'badge-speech' };
    return m[t];
}

export default function EditTestPage({ params }: { params: Promise<{ testId: string }> }) {
    const { testId } = use(params);
    const router = useRouter();
    const [test, setTest] = useState<Test | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    // New question form
    const [showQForm, setShowQForm] = useState(false);
    const [qForm, setQForm] = useState({ type: 'MCQ' as QType, prompt: '', options: ['', '', '', ''], correctAnswer: '', marks: 1, audioUrl: '' });
    const [msqSelected, setMsqSelected] = useState<string[]>([]);
    const [addingQ, setAddingQ] = useState(false);
    const [copied, setCopied] = useState(false);

    useEffect(() => { fetchTest(); }, [testId]);

    async function fetchTest() {
        const res = await fetch(`/api/admin/tests/${testId}`, { headers: { 'x-admin-key': ADMIN_KEY } });
        const data = await res.json();
        setTest(data.test);
        setLoading(false);
    }

    async function saveTest() {
        if (!test) return;
        setSaving(true);
        await fetch(`/api/admin/tests/${testId}`, {
            method: 'PUT',
            headers: { 'x-admin-key': ADMIN_KEY, 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: test.name, description: test.description, language: test.language, examName: test.examName, duration: test.duration }),
        });
        setSaving(false);
    }

    async function addQuestion() {
        setAddingQ(true);
        let correctAnswer: string | string[] | number = qForm.correctAnswer;
        if (qForm.type === 'MSQ') correctAnswer = msqSelected;
        if (qForm.type === 'NAT') correctAnswer = Number(qForm.correctAnswer);
        await fetch(`/api/admin/tests/${testId}/questions`, {
            method: 'POST',
            headers: { 'x-admin-key': ADMIN_KEY, 'Content-Type': 'application/json' },
            body: JSON.stringify({
                type: qForm.type,
                prompt: qForm.prompt,
                options: ['MCQ', 'MSQ'].includes(qForm.type) ? qForm.options.filter(Boolean) : undefined,
                correctAnswer,
                marks: qForm.marks,
                audioUrl: qForm.audioUrl || undefined,
            }),
        });
        setQForm({ type: 'MCQ', prompt: '', options: ['', '', '', ''], correctAnswer: '', marks: 1, audioUrl: '' });
        setMsqSelected([]);
        setShowQForm(false);
        setAddingQ(false);
        fetchTest();
    }

    async function deleteQuestion(qId: string) {
        if (!confirm('Delete this question?')) return;
        await fetch(`/api/admin/tests/${testId}/questions?questionId=${qId}`, { method: 'DELETE', headers: { 'x-admin-key': ADMIN_KEY } });
        fetchTest();
    }

    function copyId() {
        navigator.clipboard.writeText(testId);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    }

    if (loading) return <div className={styles.page}><div className="spinner" /></div>;
    if (!test) return <div className={styles.page}><p>Test not found</p></div>;

    return (
        <div className={styles.page}>
            <div className="flex justify-between items-center mb-6">
                <div>
                    <Link href="/admin" className={styles.back}>← Dashboard</Link>
                    <h1 className="mt-4">Edit Test</h1>
                </div>
                <div className="flex gap-2 items-center">
                    <div className={styles.testIdBadge} onClick={copyId} title="Click to copy">
                        <span>🆔</span> {testId} {copied ? '✅' : '📋'}
                    </div>
                </div>
            </div>

            {/* Test Metadata */}
            <div className={`glass-card ${styles.section}`}>
                <h3 className="mb-4">Test Details</h3>
                <div className="grid-2">
                    <div className="form-group">
                        <label className="form-label">Test Name</label>
                        <input className="input" value={test.name} onChange={e => setTest(p => p ? { ...p, name: e.target.value } : p)} />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Exam Name</label>
                        <input className="input" value={test.examName} onChange={e => setTest(p => p ? { ...p, examName: e.target.value } : p)} />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Language</label>
                        <input className="input" value={test.language} onChange={e => setTest(p => p ? { ...p, language: e.target.value } : p)} />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Duration (min)</label>
                        <input className="input" type="number" value={test.duration} onChange={e => setTest(p => p ? { ...p, duration: Number(e.target.value) } : p)} />
                    </div>
                </div>
                <div className="form-group">
                    <label className="form-label">Description</label>
                    <textarea className="textarea" value={test.description} onChange={e => setTest(p => p ? { ...p, description: e.target.value } : p)} />
                </div>
                <button className="btn btn-primary" onClick={saveTest} disabled={saving}>
                    {saving ? 'Saving...' : '💾 Save Changes'}
                </button>
            </div>

            {/* Questions */}
            <div className={`glass-card ${styles.section}`}>
                <div className="flex justify-between items-center mb-4">
                    <h3>Questions ({test.questions.length})</h3>
                    <button className="btn btn-primary btn-sm" onClick={() => setShowQForm(!showQForm)}>
                        {showQForm ? 'Cancel' : '+ Add Question'}
                    </button>
                </div>

                {showQForm && (
                    <div className={styles.qForm}>
                        <div className="grid-2">
                            <div className="form-group">
                                <label className="form-label">Question Type</label>
                                <select className="select" value={qForm.type} onChange={e => setQForm(p => ({ ...p, type: e.target.value as QType }))}>
                                    {Q_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                                </select>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Marks</label>
                                <input className="input" type="number" min={0} value={qForm.marks} onChange={e => setQForm(p => ({ ...p, marks: Number(e.target.value) }))} />
                            </div>
                        </div>
                        <div className="form-group">
                            <label className="form-label">Question Prompt</label>
                            <textarea className="textarea" placeholder="Enter question..." value={qForm.prompt} onChange={e => setQForm(p => ({ ...p, prompt: e.target.value }))} style={{ minHeight: 80 }} />
                        </div>

                        {(qForm.type === 'LISTEN') && (
                            <div className="form-group">
                                <label className="form-label">Audio URL</label>
                                <input className="input" placeholder="https://..." value={qForm.audioUrl} onChange={e => setQForm(p => ({ ...p, audioUrl: e.target.value }))} />
                            </div>
                        )}

                        {(qForm.type === 'MCQ' || qForm.type === 'MSQ') && (
                            <div className="form-group">
                                <label className="form-label">Options</label>
                                {qForm.options.map((opt, i) => (
                                    <div key={i} className={styles.optionRow}>
                                        <input className="input" placeholder={`Option ${i + 1}`} value={opt}
                                            onChange={e => { const o = [...qForm.options]; o[i] = e.target.value; setQForm(p => ({ ...p, options: o })); }} />
                                        {qForm.type === 'MCQ' ? (
                                            <input type="radio" name="correct" checked={qForm.correctAnswer === opt}
                                                onChange={() => setQForm(p => ({ ...p, correctAnswer: opt }))} title="Mark as correct" />
                                        ) : (
                                            <input type="checkbox" checked={msqSelected.includes(opt)}
                                                onChange={() => setMsqSelected(prev => prev.includes(opt) ? prev.filter(x => x !== opt) : [...prev, opt])} title="Mark as correct" />
                                        )}
                                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                                            {qForm.type === 'MCQ' ? 'Correct?' : 'Correct?'}
                                        </span>
                                    </div>
                                ))}
                                <button type="button" className="btn btn-outline btn-sm mt-4" onClick={() => setQForm(p => ({ ...p, options: [...p.options, ''] }))}>+ Add Option</button>
                            </div>
                        )}

                        {(qForm.type === 'NAT' || qForm.type === 'LISTEN' || qForm.type === 'SPEECH' || qForm.type === 'WRITE') && (
                            <div className="form-group">
                                <label className="form-label">{qForm.type === 'NAT' ? 'Correct Number Answer' : qForm.type === 'WRITE' ? 'Model Answer (Manual Grading)' : 'Reference Text / Expected Answer'}</label>
                                <input className="input" placeholder={qForm.type === 'NAT' ? '42' : 'Enter expected answer...'} value={qForm.correctAnswer as string}
                                    onChange={e => setQForm(p => ({ ...p, correctAnswer: e.target.value }))} />
                            </div>
                        )}

                        <button className="btn btn-success" onClick={addQuestion} disabled={addingQ || !qForm.prompt}>
                            {addingQ ? 'Adding...' : '✓ Add Question'}
                        </button>
                    </div>
                )}

                <div className={styles.qList}>
                    {test.questions.length === 0 && <p className={styles.empty}>No questions yet. Add your first question above.</p>}
                    {test.questions.map((q, i) => (
                        <div key={q._id} className={styles.qItem}>
                            <div className={styles.qTop}>
                                <span className={styles.qNum}>Q{i + 1}</span>
                                <span className={`badge ${badgeClass(q.type)}`}>{q.type}</span>
                                <span className={styles.qMarks}>{q.marks} mark{q.marks !== 1 ? 's' : ''}</span>
                                <button className="btn btn-danger btn-sm" style={{ marginLeft: 'auto' }} onClick={() => deleteQuestion(q._id)}>Delete</button>
                            </div>
                            <p className={styles.qPrompt}>{q.prompt}</p>
                            {q.options && q.options.length > 0 && (
                                <div className={styles.qOptions}>
                                    {q.options.map((opt, j) => (
                                        <span key={j} className={styles.optChip}>{String.fromCharCode(65 + j)}. {opt}</span>
                                    ))}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
