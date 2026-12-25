'use client';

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
import Link from 'next/link';
import { useState } from 'react';
import { useUpdateQuery } from '@/components/hooks';
import { MetricFlowLogo } from '@/components/svg';

export function RegisterForm() {
  const [sent, setSent] = useState(false);
  const { mutateAsync, error } = useUpdateQuery('/auth/register');
  const handleSubmit = async (data: { username: string; email: string; password: string }) => {
    await mutateAsync(data, { onSuccess: () => setSent(true) });
  };
  if (sent) return <p role="status">Check your email to verify your account before signing in.</p>;
  return (
    <Column justifyContent="center" alignItems="center" gap="5" width="100%">
      <Icon size="lg">
        <MetricFlowLogo width={32} height={32} />
      </Icon>
      <Heading>Create your MetricFlow account</Heading>
      <Text size="sm" color="muted" align="center">
        Start with a private analytics workspace.
      </Text>
      <Form
        onSubmit={handleSubmit}
        error={error ? (error as Error).message : undefined}
        defaultValues={{ username: '', email: '', password: '' }}
        style={{ minWidth: 0, width: '100%' }}
      >
        <FormField label="Username" name="username" rules={{ required: 'Username is required' }}>
          <TextField autoComplete="username" />
        </FormField>
        <FormField label="Email" name="email" rules={{ required: 'Email is required' }}>
          <TextField autoComplete="email" type="email" />
        </FormField>
        <FormField
          label="Password"
          name="password"
          rules={{ required: 'Password is required', minLength: 8 }}
        >
          <PasswordField autoComplete="new-password" />
        </FormField>
        <FormButtons>
          <FormSubmitButton variant="primary" style={{ flex: 1 }}>
            Create account
          </FormSubmitButton>
        </FormButtons>
      </Form>
      <Text size="sm">
        <Link href="/login">Already have an account? Sign in</Link>
      </Text>
    </Column>
  );
}
