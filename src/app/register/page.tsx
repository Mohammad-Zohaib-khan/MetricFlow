import type { Metadata } from 'next';
import { LoginPageWrapper } from '@/app/login/LoginPage';
import { RegisterForm } from './RegisterForm';

export const metadata: Metadata = {
  title: 'Create account | MetricFlow',
};

export default function RegisterPage() {
  return (
    <LoginPageWrapper>
      <RegisterForm />
    </LoginPageWrapper>
  );
}
