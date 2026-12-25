'use client';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { LoginPageWrapper } from '@/app/login/LoginPage';

export default function VerifyEmailPage() {
  const search = useSearchParams();
  const token = search.get('token') || '';
  const [result, setResult] = useState<'loading' | 'success' | 'error'>('loading');

  useEffect(() => {
    if (!token) {
      setResult('error');
      return;
    }
    fetch('/api/auth/verify-email/confirm', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ token }),
    }).then(response => setResult(response.ok ? 'success' : 'error'));
  }, [token]);

  return (
    <LoginPageWrapper>
      <div aria-live="polite" style={{ width: '100%', display: 'grid', gap: 12, textAlign: 'center' }}>
        <h2>Email verification</h2>
        {result === 'loading' && <p>Verifying…</p>}
        {result === 'success' && <p>Your email has been verified. <a href="/login">Sign in</a></p>}
        {result === 'error' && <p>The verification link is invalid or expired.</p>}
      </div>
    </LoginPageWrapper>
  );
}
