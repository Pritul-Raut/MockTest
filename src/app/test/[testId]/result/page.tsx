'use client';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import styles from './page.module.css';

interface Answer {
    questionId: string;
    answer: string | string[] | number | null;
    speechTranscript?: string;
    isCorrect?: boolean;
    marksAwarded?: number;
}

interface Question {
    _id: string;
    type: string;
    prompt: string;
    options?: string[];
    correctAnswer?: string | string[] | number;
    marks: number;
}

interface Submission {
    score: number;
    totalMarks: number;
    percentage: number;
    timeTakenSeconds: number;
    answers: Answer[];
    submittedAt: string;
}

export default function ResultPage({ params }: { params: Promise<{ testId: string }> }) {
    const searchParams = useSearchParams();
    const userId = searchParams.get('userId') || '';
    const [testId, setTestId] = useState('');
    const [sub, setSub] = useState<Submission | null>(null);
    const [questions, setQuestions] = useState<Question[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        params.then(p => {
            setTestId(p.testId);
            fetch(`/api/test/${p.testId}/result?userId=${encodeURIComponent(userId)}`)
                .then(r => r.json())
                .then(data => {
                    setSub(data.submission);
                    setQuestions(data.test?.questions || []);
                    setLoading(false);
                });
        });
    }, []);

    if (loading) return (
        <div className={styles.page}>
            <div className="spinner" style={{ width: 48, height: 48, margin: '20vh auto' }} />
        </div>
    );

    if (!sub) return (
        <div className={styles.page}>
            <p style={{ color: 'var(--text-muted)', textAlign: 'center', marginTop: '20vh' }}>No submission found.</p>
        </div>
    );

    const passed = sub.percentage >= 40;

    function formatTime(s: number) {
        const m = Math.floor(s / 60), sec = s % 60;
        return `${m}m ${sec}s`;
    }

    function getAnswerDisplay(ans: Answer, q?: Question): React.ReactNode {
        if (ans.answer === null || ans.answer === undefined || ans.answer === '') return <span className={styles.noAns}>—</span>;
        if (q?.type === 'SPEECH') return <span>{ans.speechTranscript || 'Recorded'}</span>;
        if (Array.isArray(ans.answer)) return <span>{(ans.answer as string[]).join(', ') || '—'}</span>;
        return <span>{String(ans.answer)}</span>;
    }

    return (
        <div className={styles.page}>
            <div className={styles.bg} />
            <div className={styles.container}>
                {/* Hero Score */}
                <div className={`glass-card ${styles.scoreCard}`}>
                    <div className={styles.scoreIcon}>{passed ? '🎉' : '📚'}</div>
                    <h1 className={styles.scoreHeading}>{passed ? 'Well Done!' : 'Keep Practicing!'}</h1>
                    <div className={styles.scoreCircle}>
                        <span className={`${styles.scoreNum} ${passed ? 'gradient-text' : ''}`}>{sub.percentage}%</span>
                        <span className={styles.scoreLabel}>Score</span>
                    </div>
                    <div className={styles.statsRow}>
                        <div className={styles.statItem}>
                            <span className={styles.statVal}>{sub.score}</span>
                            <span className={styles.statKey}>Marks Earned</span>
                        </div>
                        <div className={styles.statDivider} />
                        <div className={styles.statItem}>
                            <span className={styles.statVal}>{sub.totalMarks}</span>
                            <span className={styles.statKey}>Total Marks</span>
                        </div>
                        <div className={styles.statDivider} />
                        <div className={styles.statItem}>
                            <span className={styles.statVal}>{formatTime(sub.timeTakenSeconds)}</span>
                            <span className={styles.statKey}>Time Taken</span>
                        </div>
                    </div>
                </div>

                {/* Per-Question Review */}
                {questions.length > 0 && (
                    <div className={`glass-card ${styles.reviewCard}`}>
                        <h2 className="mb-4">Answer Review</h2>
                        <div className={styles.reviewList}>
                            {sub.answers.map((ans, i) => {
                                const q = questions.find(q => q._id === ans.questionId);
                                return (
                                    <div key={i} className={`${styles.reviewItem} ${ans.isCorrect === true ? styles.correct : ans.isCorrect === false ? styles.wrong : styles.neutral}`}>
                                        <div className={styles.reviewTop}>
                                            <span className={styles.reviewNum}>Q{i + 1}</span>
                                            {q && <span className={`badge badge-${q.type.toLowerCase()}`}>{q.type}</span>}
                                            <span className={styles.reviewIcon}>{ans.isCorrect === true ? '✅' : ans.isCorrect === false ? '❌' : '➖'}</span>
                                            <span className={styles.reviewMarks}>{ans.marksAwarded}/{q?.marks || 0} marks</span>
                                        </div>
                                        {q && <p className={styles.reviewPrompt}>{q.prompt}</p>}
                                        <div className={styles.reviewAnswers}>
                                            <div><span className={styles.answLabel}>Your Answer:</span> {getAnswerDisplay(ans, q)}</div>
                                            {q?.type !== 'WRITE' && q?.type !== 'SPEECH' && q?.correctAnswer !== undefined && (
                                                <div><span className={styles.answLabel}>Correct:</span> <span className={styles.correct2}>{Array.isArray(q.correctAnswer) ? q.correctAnswer.join(', ') : String(q.correctAnswer)}</span></div>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                <div className="flex gap-3 justify-between mt-6">
                    <Link href="/" className="btn btn-outline btn-lg">← Home</Link>
                    <span className={styles.submittedTime}>Submitted: {new Date(sub.submittedAt).toLocaleString()}</span>
                </div>
            </div>
        </div>
    );
}
