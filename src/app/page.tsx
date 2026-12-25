'use client';
import { getClientAuthToken } from '@/lib/client';
import { LAST_TEAM_CONFIG } from '@/lib/constants';
import { getItem } from '@/lib/storage';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import styles from './page.module.css';

export default function RootPage() {
  const router = useRouter();
  const [showLanding, setShowLanding] = useState(false);

  useEffect(() => {
    const lastTeam = getItem(LAST_TEAM_CONFIG);

    // Without a token we already know the user is logged out; skip the /websites.
    if (!process.env.cloudMode && !getClientAuthToken()) {
      setShowLanding(true);
    } else if (lastTeam) {
      router.replace(`/teams/${lastTeam}/websites`);
    } else {
      router.replace(`/websites`);
    }
  }, [router]);

  if (!showLanding) return null;

  return (
    <main className={styles.shell}>
      <section className={styles.story}>
        <div>
          <div style={{ color: 'var(--zen-primary)', letterSpacing: '0.12em', fontSize: 12, fontWeight: 700 }}>METRICFLOW ANALYTICS</div>
        </div>
        <div style={{ maxWidth: 620 }}>
          <h1 className={styles.storyTitle}>Turn traffic into clear decisions.</h1>
          <p className={styles.storyText}>
            A privacy-first analytics workspace for traffic, engagement and weekly business performance.
          </p>
        </div>
        <div style={{ color: 'var(--zen-fg-muted)', fontSize: 13 }}>MetricFlow | Privacy-first analytics</div>
      </section>
      <aside className={styles.entry}>
        <div className={styles.card}>
          <h2 style={{ margin: '0 0 8px' }}>Welcome to MetricFlow</h2>
          <p style={{ color: 'var(--zen-fg-muted)', marginBottom: 24 }}>Sign in or create a workspace account.</p>
          <div style={{ display: 'grid', gap: 10 }}>
            <button onClick={() => router.push('/login')} style={{ height: 44, border: 0, borderRadius: 8, background: '#806743', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>Sign in</button>
            <button onClick={() => router.push('/register')} style={{ height: 44, border: '1px solid #e7e5e1', borderRadius: 8, background: '#fff', color: '#181a1e', fontWeight: 700, cursor: 'pointer' }}>Create account</button>
          </div>
        </div>
      </aside>
    </main>
  );
}
