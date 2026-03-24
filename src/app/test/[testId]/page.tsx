'use client';
import { useEffect, useRef, useState, use } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import styles from './page.module.css';

// ── Question Types ──────────────────────────────────────────────────────────
interface Question {
    _id: string;
    type: 'MCQ' | 'MSQ' | 'NAT' | 'WRITE' | 'LISTEN' | 'SPEECH';
    prompt: string;
    options?: string[];
    marks: number;
    audioUrl?: string;
}
interface TestData {
    testId: string;
    name: string;
    examName: string;
    language: string;
    duration: number;
    questions: Question[];
}

// ── Timer ──────────────────────────────────────────────────────────────────
function Timer({ seconds, onExpire }: { seconds: number; onExpire: () => void }) {
    const [remaining, setRemaining] = useState(seconds);
    const ref = useRef<NodeJS.Timeout>(null!);
    const called = useRef(false);

    useEffect(() => {
        ref.current = setInterval(() => {
            setRemaining(prev => {
                if (prev <= 1) {
                    clearInterval(ref.current);
                    if (!called.current) { called.current = true; onExpire(); }
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
        return () => clearInterval(ref.current);
    }, []);

    const m = Math.floor(remaining / 60);
    const s = remaining % 60;
    const danger = remaining < 300;

    return (
        <div className={`${styles.timer} ${danger ? styles.timerDanger : ''}`}>
            <span>⏱</span>
            <span>{String(m).padStart(2, '0')}:{String(s).padStart(2, '0')}</span>
        </div>
    );
}

// ── MCQ ──────────────────────────────────────────────────────────────────
function MCQQuestion({ question, answer, onChange }: { question: Question; answer: string | null; onChange: (v: string) => void }) {
    return (
        <div className={styles.qBody}>
            <div className={styles.options}>
                {(question.options || []).map((opt, i) => (
                    <button key={i} className={`option-btn ${answer === opt ? 'selected' : ''}`} onClick={() => onChange(opt)}>
                        <span className={styles.optLabel}>{String.fromCharCode(65 + i)}</span>
                        {opt}
                    </button>
                ))}
            </div>
        </div>
    );
}

// ── MSQ ──────────────────────────────────────────────────────────────────
function MSQQuestion({ question, answer, onChange }: { question: Question; answer: string[]; onChange: (v: string[]) => void }) {
    const toggle = (opt: string) => {
        const next = answer.includes(opt) ? answer.filter(x => x !== opt) : [...answer, opt];
        onChange(next);
    };
    return (
        <div className={styles.qBody}>
            <p className={styles.hint}>Select all that apply</p>
            <div className={styles.options}>
                {(question.options || []).map((opt, i) => (
                    <button key={i} className={`option-btn ${answer.includes(opt) ? 'selected' : ''}`} onClick={() => toggle(opt)}>
                        <span className={`${styles.checkbox} ${answer.includes(opt) ? styles.checked : ''}`}>{answer.includes(opt) ? '✓' : ''}</span>
                        <span className={styles.optLabel}>{String.fromCharCode(65 + i)}</span>
                        {opt}
                    </button>
                ))}
            </div>
        </div>
    );
}

// ── NAT ──────────────────────────────────────────────────────────────────
function NATQuestion({ answer, onChange }: { answer: string; onChange: (v: string) => void }) {
    return (
        <div className={styles.qBody}>
            <p className={styles.hint}>Enter a numerical value</p>
            <input className={`input ${styles.natInput}`} type="number" step="any" placeholder="Type your answer here..." value={answer} onChange={e => onChange(e.target.value)} />
        </div>
    );
}

// ── WRITE ──────────────────────────────────────────────────────────────────
function WriteQuestion({ answer, onChange }: { answer: string; onChange: (v: string) => void }) {
    return (
        <div className={styles.qBody}>
            <p className={styles.hint}>Write your answer below (manually graded)</p>
            <textarea className={`textarea ${styles.writeArea}`} placeholder="Start writing your answer..." value={answer} onChange={e => onChange(e.target.value)} />
            <div className={styles.wordCount}>{answer.trim().split(/\s+/).filter(Boolean).length} words</div>
        </div>
    );
}

// ── LISTEN ──────────────────────────────────────────────────────────────────
function ListenQuestion({ question, answer, onChange }: { question: Question; answer: string; onChange: (v: string) => void }) {
    return (
        <div className={styles.qBody}>
            <div className={styles.audioPlayer}>
                <span>🔊</span>
                <audio controls src={question.audioUrl} style={{ flex: 1 }} />
            </div>
            <p className={styles.hint}>Listen carefully and type what you hear</p>
            <input className="input" placeholder="Type what you heard..." value={answer} onChange={e => onChange(e.target.value)} />
        </div>
    );
}

// ── SPEECH ──────────────────────────────────────────────────────────────────
interface ISpeechRecognition {
    continuous: boolean;
    interimResults: boolean;
    lang: string;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onresult: ((event: any) => void) | null;
    onend: (() => void) | null;
    start: () => void;
    stop: () => void;
}

function SpeechQuestion({ answer, onTranscript }: { answer: string; onTranscript: (v: string, t: string) => void }) {
    const [recording, setRecording] = useState(false);
    const [transcript, setTranscript] = useState(answer);
    const recRef = useRef<ISpeechRecognition | null>(null);

    function startRecording() {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const SpeechRecognitionCtor = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        if (!SpeechRecognitionCtor) { alert('Speech recognition not supported in this browser. Try Chrome.'); return; }
        const rec: ISpeechRecognition = new SpeechRecognitionCtor();
        rec.continuous = true;
        rec.interimResults = true;
        rec.lang = 'en-US';
        let finalText = '';
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        rec.onresult = (event: any) => {
            let t = '';
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            for (const result of Array.from(event.results) as any[]) {
                if (result.isFinal) finalText += result[0].transcript;
                else t += result[0].transcript;
            }
            const combined = finalText + t;
            setTranscript(combined);
        };
        rec.onend = () => {
            setRecording(false);
            onTranscript(finalText, finalText);
        };
        recRef.current = rec;
        rec.start();
        setRecording(true);
    }

    function stopRecording() {
        recRef.current?.stop();
    }

    return (
        <div className={styles.qBody}>
            <p className={styles.hint}>Click the microphone to record your spoken answer</p>
            <div className={styles.speechControls}>
                {recording ? (
                    <>
                        <div className="waveform">
                            {[1, 2, 3, 4, 5].map(i => <div key={i} className="waveform-bar" style={{ height: `${Math.random() * 30 + 8}px` }} />)}
                        </div>
                        <button className={`btn btn-danger`} onClick={stopRecording}>⏹ Stop Recording</button>
                    </>
                ) : (
                    <button className={`btn btn-primary btn-lg`} onClick={startRecording}>🎤 Start Speaking</button>
                )}
            </div>
            {transcript && (
                <div className={styles.transcriptBox}>
                    <p className={styles.hint}>Transcript:</p>
                    <p>{transcript}</p>
                </div>
            )}
        </div>
    );
}

// ── MAIN TEST PAGE ─────────────────────────────────────────────────────────
export default function TestPage({ params }: { params: Promise<{ testId: string }> }) {
    const { testId } = use(params);
    const searchParams = useSearchParams();
    const userId = searchParams.get('userId') || '';
    const router = useRouter();

    const [test, setTest] = useState<TestData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [currentQ, setCurrentQ] = useState(0);
    const [answers, setAnswers] = useState<Record<string, { answer: string | string[] | number | null; speechTranscript?: string }>>({});
    const [submitting, setSubmitting] = useState(false);
    const startTime = useRef(Date.now());

    useEffect(() => {
        if (!userId) { router.push('/'); return; }
        fetchTest();
    }, []);

    async function fetchTest() {
        const res = await fetch(`/api/test/${testId}`, { headers: { 'x-user-id': userId } });
        if (!res.ok) { const d = await res.json(); setError(d.error || 'Could not load test'); setLoading(false); return; }
        const data = await res.json();
        setTest(data.test);
        const init: typeof answers = {};
        data.test.questions.forEach((q: Question) => { init[q._id] = { answer: q.type === 'MSQ' ? [] : null }; });
        setAnswers(init);
        setLoading(false);
    }

    function setAnswer(qId: string, value: string | string[] | number | null, speechTranscript?: string) {
        setAnswers(prev => ({ ...prev, [qId]: { answer: value, speechTranscript } }));
    }

    function getAnswerStatus(qId: string) {
        const a = answers[qId]?.answer;
        if (a === null || a === undefined || a === '') return 'empty';
        if (Array.isArray(a) && a.length === 0) return 'empty';
        return 'answered';
    }

    async function submitTest() {
        if (!test) return;
        const unanswered = test.questions.filter(q => getAnswerStatus(q._id) === 'empty').length;
        if (unanswered > 0 && !confirm(`${unanswered} question(s) unanswered. Submit anyway?`)) return;
        setSubmitting(true);
        const timeTakenSeconds = Math.round((Date.now() - startTime.current) / 1000);
        const payload = test.questions.map(q => ({
            questionId: q._id,
            answer: answers[q._id]?.answer,
            speechTranscript: answers[q._id]?.speechTranscript,
        }));
        const res = await fetch(`/api/test/${testId}/submit`, {
            method: 'POST',
            headers: { 'x-user-id': userId, 'Content-Type': 'application/json' },
            body: JSON.stringify({ answers: payload, timeTakenSeconds }),
        });
        if (res.ok) {
            router.push(`/test/${testId}/result?userId=${encodeURIComponent(userId)}`);
        } else {
            const d = await res.json();
            alert(d.error || 'Submission failed');
            setSubmitting(false);
        }
    }

    if (loading) return (
        <div className={styles.loadingScreen}>
            <div className="spinner" style={{ width: 48, height: 48 }} />
            <p>Loading test...</p>
        </div>
    );

    if (error) return (
        <div className={styles.loadingScreen}>
            <p className={styles.errorText}>⚠️ {error}</p>
            <a href="/" className="btn btn-outline mt-4">← Go Back</a>
        </div>
    );

    if (!test || test.questions.length === 0) return (
        <div className={styles.loadingScreen}><p>No questions in this test.</p></div>
    );

    const q = test.questions[currentQ];
    const ans = answers[q._id];

    return (
        <div className={styles.shell}>
            {/* ── Top Bar ── */}
            <header className={styles.topBar}>
                <div className={styles.testMeta}>
                    <span className={styles.examBadge}>{test.examName}</span>
                    <span className={styles.testName}>{test.name}</span>
                </div>
                <Timer seconds={test.duration * 60} onExpire={submitTest} />
                <button className="btn btn-primary" onClick={submitTest} disabled={submitting}>
                    {submitting ? 'Submitting...' : '✓ Submit Test'}
                </button>
            </header>

            <div className={styles.body}>
                {/* ── Question Panel ── */}
                <section className={styles.questionPanel}>
                    <div className={styles.qHeader}>
                        <div className="flex items-center gap-3">
                            <span className={styles.qNum}>Question {currentQ + 1} of {test.questions.length}</span>
                            <span className={`badge badge-${q.type.toLowerCase()}`}>{q.type}</span>
                            <span className={styles.marks}>{q.marks} mark{q.marks !== 1 ? 's' : ''}</span>
                        </div>
                    </div>

                    <div className={styles.prompt}>{q.prompt}</div>

                    {q.type === 'MCQ' && (
                        <MCQQuestion question={q} answer={ans?.answer as string ?? null}
                            onChange={v => setAnswer(q._id, v)} />
                    )}
                    {q.type === 'MSQ' && (
                        <MSQQuestion question={q} answer={(ans?.answer as string[]) || []}
                            onChange={v => setAnswer(q._id, v)} />
                    )}
                    {q.type === 'NAT' && (
                        <NATQuestion answer={String(ans?.answer ?? '')}
                            onChange={v => setAnswer(q._id, v === '' ? null : Number(v))} />
                    )}
                    {q.type === 'WRITE' && (
                        <WriteQuestion answer={String(ans?.answer ?? '')}
                            onChange={v => setAnswer(q._id, v)} />
                    )}
                    {q.type === 'LISTEN' && (
                        <ListenQuestion question={q} answer={String(ans?.answer ?? '')}
                            onChange={v => setAnswer(q._id, v)} />
                    )}
                    {q.type === 'SPEECH' && (
                        <SpeechQuestion answer={String(ans?.speechTranscript ?? '')}
                            onTranscript={(v, t) => setAnswer(q._id, v, t)} />
                    )}

                    {/* Navigation Arrows */}
                    <div className={styles.navArrows}>
                        <button className="btn btn-outline" disabled={currentQ === 0} onClick={() => setCurrentQ(p => p - 1)}>← Prev</button>
                        {currentQ < test.questions.length - 1 ? (
                            <button className="btn btn-primary" onClick={() => setCurrentQ(p => p + 1)}>Next →</button>
                        ) : (
                            <button className="btn btn-success" onClick={submitTest} disabled={submitting}>✓ Submit</button>
                        )}
                    </div>
                </section>

                {/* ── Navigator Sidebar ── */}
                <aside className={styles.navigator}>
                    <p className={styles.navTitle}>Question Navigator</p>
                    <div className={styles.navGrid}>
                        {test.questions.map((question, i) => {
                            const status = getAnswerStatus(question._id);
                            return (
                                <button
                                    key={question._id}
                                    className={`q-nav-btn ${i === currentQ ? 'active' : status === 'answered' ? 'answered' : ''}`}
                                    onClick={() => setCurrentQ(i)}
                                >
                                    {i + 1}
                                </button>
                            );
                        })}
                    </div>
                    <div className={styles.legend}>
                        <div className={styles.legendItem}><span className="q-nav-btn answered" style={{ width: 14, height: 14, borderRadius: 3 }} />Answered</div>
                        <div className={styles.legendItem}><span className="q-nav-btn" style={{ width: 14, height: 14, borderRadius: 3 }} />Not Answered</div>
                        <div className={styles.legendItem}><span className="q-nav-btn active" style={{ width: 14, height: 14, borderRadius: 3, background: 'var(--accent-primary)' }} />Current</div>
                    </div>
                    <div className={styles.summary}>
                        <div><span>{test.questions.filter(q => getAnswerStatus(q._id) === 'answered').length}</span> Answered</div>
                        <div><span>{test.questions.filter(q => getAnswerStatus(q._id) === 'empty').length}</span> Remaining</div>
                    </div>
                </aside>
            </div>
        </div>
    );
}
