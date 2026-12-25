'use client';
import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { LoginPageWrapper } from '@/app/login/LoginPage';

export default function ResetPasswordPage() {
  const search = useSearchParams();
  const token = search.get('token') || '';
  const [password, setPassword] = useState('');
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const response = await fetch('/api/auth/password-recovery/confirm', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ token, password }),
    });
    if (!response.ok) {
      setError('The reset link is invalid or expired.');
      return;
    }
    setDone(true);
  };

  return (
    <LoginPageWrapper>
      <form onSubmit={submit} style={{ width: '100%', display: 'grid', gap: 16 }}>
        <h2>Choose a new password</h2>
        {done ? (
          <p>Password updated. You can now sign in.</p>
        ) : (
          <>
            <label>
              New password
              <input
                type="password" required minLength={8} autoComplete="new-password"
                value={password}
                onChange={event => setPassword(event.target.value)}
                style={{ display: 'block', width: '100%', minHeight: 44, marginTop: 8 }}
              />
            </label>
            {error && <p role="alert" style={{ color: '#b36d68' }}>{error}</p>}
            <button type="submit" style={{ minHeight: 44, background: '#806743', color: '#fff', border: 0, borderRadius: 8 }}>
              Update password
            </button>
          </>
        )}
      </form>
    </LoginPageWrapper>
  );
}
