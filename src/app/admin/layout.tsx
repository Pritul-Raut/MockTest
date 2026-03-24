import AdminLayout from '@/components/AdminLayout';
import type { Metadata } from 'next';
import '../globals.css';

export const metadata: Metadata = { title: 'Admin — ExamForge' };

export default function Layout({ children }: { children: React.ReactNode }) {
    return <AdminLayout>{children}</AdminLayout>;
}
