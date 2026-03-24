'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import styles from './AdminLayout.module.css';

const navItems = [
    { href: '/admin', label: 'Dashboard', icon: '📊' },
    { href: '/admin/tests', label: 'Tests', icon: '📝' },
    { href: '/admin/access', label: 'Access Control', icon: '🔐' },
    { href: '/admin/submissions', label: 'Submissions', icon: '📋' },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    return (
        <div className={styles.shell}>
            <aside className={styles.sidebar}>
                <div className={styles.brand}>
                    <span>⚡</span>
                    <span className="gradient-text">ExamForge</span>
                </div>
                <p className={styles.brandSub}>Admin Panel</p>
                <nav className={styles.nav}>
                    {navItems.map(item => {
                        const active = pathname === item.href || (item.href !== '/admin' && pathname.startsWith(item.href));
                        return (
                            <Link key={item.href} href={item.href} className={`${styles.navItem} ${active ? styles.active : ''}`}>
                                <span className={styles.navIcon}>{item.icon}</span>
                                {item.label}
                            </Link>
                        );
                    })}
                </nav>
                <div className={styles.sidebarFooter}>
                    <Link href="/" className={styles.userSiteLink}>← User Site</Link>
                </div>
            </aside>
            <main className={styles.main}>{children}</main>
        </div>
    );
}
