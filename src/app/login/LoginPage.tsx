'use client';
import { Loading } from '@umami/react-zen';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useLoginQuery } from '@/components/hooks';
import { LoginForm } from './LoginForm';
import type { PropsWithChildren } from 'react';
import styles from './LoginPage.module.css';

export function LoginPageWrapper({ children }: PropsWithChildren) {
  const { user, isLoading } = useLoginQuery();
  const router = useRouter();

  useEffect(() => {
    if (user) {
      router.replace('/');
    }
  }, [user, router]);

  if (isLoading || user) {
    return <Loading placement="absolute" />;
  }

  return (
    <div className={styles.shell}>
      <section className={styles.story} aria-label="MetricFlow overview">
        <div className={styles.storyContent}>
          <div className={styles.eyebrow}>Privacy-first analytics</div>
          <h1 className={styles.storyTitle}>Turn traffic into clear decisions.</h1>
          <p className={styles.storyText}>
            One refined workspace for traffic, engagement and weekly business performance.
          </p>
        </div>
      </section>
      <main className={styles.formArea}>
        <div className={styles.formCard}>{children}</div>
      </main>
    </div>
  );
}

export function LoginPage() {
  return (
    <LoginPageWrapper>
      <LoginForm />
    </LoginPageWrapper>
  );
}
