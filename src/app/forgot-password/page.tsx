'use client';
import { useState } from 'react';
import { LoginPageWrapper } from '@/app/login/LoginPage';

export default function ForgotPasswordPage() {
  const [username, setUsername] = useState('');
  const [sent, setSent] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    await fetch('/api/auth/password-recovery/request', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ username }),
    });
    setSent(true);
  };

  return (
    <LoginPageWrapper>
      <form onSubmit={submit} style={{ width: '100%', display: 'grid', gap: 16 }}>
        <h2>Reset your password</h2>
        {sent ? (
          <p>If the account exists, reset instructions were sent.</p>
        ) : (
          <>
            <label>
              Username or email
              <input
                value={username}
                onChange={event => setUsername(event.target.value)}
                style={{ display: 'block', width: '100%', minHeight: 44, marginTop: 8 }}
              />
            </label>
            <button type="submit" style={{ minHeight: 44, background: '#806743', color: '#fff', border: 0, borderRadius: 8 }}>
              Send reset link
            </button>
          </>
        )}
      </form>
    </LoginPageWrapper>
  );
}
