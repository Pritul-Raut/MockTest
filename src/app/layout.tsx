import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'ExamForge — Online Test Platform',
  description: 'Take tests with MCQ, MSQ, NAT, Writing, Listening, and Speech questions',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
