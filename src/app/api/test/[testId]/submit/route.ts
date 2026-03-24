import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Test from '@/models/Test';
import UserTestAccess from '@/models/UserTestAccess';
import Submission from '@/models/Submission';
import { IQuestion } from '@/models/Test';

// POST /api/test/[testId]/submit
export async function POST(req: NextRequest, { params }: { params: Promise<{ testId: string }> }) {
    await connectDB();
    const { testId } = await params;
    const userId = req.headers.get('x-user-id');
    if (!userId) return NextResponse.json({ error: 'x-user-id header required' }, { status: 401 });

    const test = await Test.findOne({ testId });
    if (!test) return NextResponse.json({ error: 'Test not found' }, { status: 404 });

    const access = await UserTestAccess.findOne({ userId, testId });
    if (!access) return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    if (test.testType === 'exam' && access.status === 'completed') {
        return NextResponse.json({ error: 'Already submitted' }, { status: 400 });
    }
    if (!test) return NextResponse.json({ error: 'Test not found' }, { status: 404 });

    const body = await req.json();
    const { answers, timeTakenSeconds } = body;

    let score = 0;
    const totalMarks = test.questions.reduce((sum: number, q: IQuestion) => sum + q.marks, 0);

    const gradedAnswers = answers.map((ans: { questionId: string; answer: string | string[] | number | null; speechTranscript?: string }) => {
        const question = test.questions.find((q: IQuestion) => q._id.toString() === ans.questionId);
        if (!question) return { ...ans, isCorrect: false, marksAwarded: 0 };

        let isCorrect = false;
        let marksAwarded = 0;

        if (question.type === 'MCQ') {
            isCorrect = ans.answer === question.correctAnswer;
        } else if (question.type === 'MSQ') {
            const userArr = Array.isArray(ans.answer) ? [...ans.answer].sort() : [];
            const correctArr = Array.isArray(question.correctAnswer) ? [...question.correctAnswer].sort() : [];
            isCorrect = JSON.stringify(userArr) === JSON.stringify(correctArr);
        } else if (question.type === 'NAT') {
            isCorrect = Number(ans.answer) === Number(question.correctAnswer);
        } else if (question.type === 'LISTEN') {
            isCorrect = String(ans.answer).trim().toLowerCase() === String(question.correctAnswer).trim().toLowerCase();
        } else if (question.type === 'SPEECH') {
            // Auto-grade by transcript similarity
            const transcript = (ans.speechTranscript || '').trim().toLowerCase();
            const reference = String(question.correctAnswer || '').trim().toLowerCase();
            isCorrect = reference.length > 0 && transcript.includes(reference.substring(0, Math.min(reference.length, 20)));
        }
        // WRITE: manual grading, always 0 auto

        if (isCorrect) {
            marksAwarded = question.marks;
            score += marksAwarded;
        }

        return { questionId: ans.questionId, answer: ans.answer, speechTranscript: ans.speechTranscript, isCorrect, marksAwarded };
    });

    const percentage = totalMarks > 0 ? Math.round((score / totalMarks) * 100) : 0;

    const submission = await Submission.create({
        userId, testId, answers: gradedAnswers, score, totalMarks, percentage,
        timeTakenSeconds: timeTakenSeconds || 0, submittedAt: new Date(),
    });

    await UserTestAccess.updateOne({ userId, testId }, { status: 'completed', completedAt: new Date() });

    return NextResponse.json({ submission, score, totalMarks, percentage });
}
