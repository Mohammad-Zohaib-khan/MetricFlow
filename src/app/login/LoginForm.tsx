import {
  Column,
  Form,
  FormButtons,
  FormField,
  FormSubmitButton,
  Heading,
  Icon,
  PasswordField,
  Text,
  TextField,
} from '@umami/react-zen';
import { useRouter } from 'next/navigation';
import { useMessages, useUpdateQuery } from '@/components/hooks';
import { MetricFlowLogo } from '@/components/svg';
import { setClientAuthToken } from '@/lib/client';
import { consumeReturnUrl } from '@/lib/return-url';
import { setUser } from '@/store/app';
import { useState, useEffect } from 'react';
import Link from 'next/link';

export function LoginForm() {
  const { t, labels, getErrorMessage } = useMessages();
  const router = useRouter();
  const { mutateAsync, error } = useUpdateQuery('/auth/login');

  const [notice, setNotice] = useState('');
  useEffect(() => {
    if (new URLSearchParams(window.location.search).has('oauth'))
      setNotice('Google sign-in failed. Use your existing sign-in method.');
  }, []);
  const handleGoogleLogin = async () => {
    try {
      const response = await fetch('/api/auth/google/start', { method: 'POST' });
      const data = await response.json();
      if (data.url) {
        window.location.assign(data.url);
      } else setNotice('Google sign-in is not configured.');
    } catch {
      setNotice('Google sign-in is unavailable.');
    }
  };

  const handleSubmit = async (data: any) => {
    await mutateAsync(data, {
      onSuccess: async (response: any) => {
        if (response.requiresTwoFactor) {
          sessionStorage.setItem('umami.partial-token', response.partialToken);
          router.push('/login/two-factor');
          return;
        }
        setClientAuthToken(response.token);
        setUser(response.user);
        router.push(consumeReturnUrl() ?? '/');
      },
    });
  };

  return (
    <Column justifyContent="center" alignItems="center" gap="5">
      <Icon size="lg">
        <MetricFlowLogo width={32} height={32} />
      </Icon>
      <Heading>MetricFlow</Heading>
      <div style={{ fontSize: 14, opacity: 0.75, textAlign: 'center' }}>
        Privacy-focused analytics and business intelligence
      </div>
      <Form
        onSubmit={handleSubmit}
        error={getErrorMessage(error)}
        defaultValues={{ username: '', password: '' }}
        style={{ width: '100%' }}
      >
        <FormField
          label={t(labels.username)}
          data-test="input-username"
          name="username"
          rules={{ required: t(labels.required) }}
        >
          <TextField autoComplete="username" autoFocus />
        </FormField>

        <FormField
          label={t(labels.password)}
          data-test="input-password"
          name="password"
          rules={{ required: t(labels.required) }}
        >
          <PasswordField autoComplete="current-password" />
        </FormField>
        <FormButtons>
          <FormSubmitButton
            data-test="button-submit"
            variant="primary"
            style={{ flex: 1 }}
            isDisabled={false}
          >
            {t(labels.login)}
          </FormSubmitButton>
        </FormButtons>
      </Form>
      {notice && <p role="alert">{notice}</p>}
      <button
        type="button"
        onClick={handleGoogleLogin}
        style={{
          width: '100%',
          minHeight: 44,
          borderRadius: 8,
          border: '1px solid #e7e5e1',
          background: '#fff',
          color: '#181a1e',
          fontWeight: 700,
          cursor: 'pointer',
        }}
      >
        Continue with Google
      </button>
      <Text size="sm">
        <Link href="/register">Create an account</Link>
      </Text>
      <Text size="sm">
        <Link href="/forgot-password">Forgot password?</Link>
      </Text>
    </Column>
  );
}
