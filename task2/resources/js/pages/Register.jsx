import { router } from '@inertiajs/react';
import AuthForm from '../components/AuthForm.jsx';
import { useAuth } from '../auth/AuthContext.jsx';

export default function Register() {
  const { register } = useAuth();

  return (
    <AuthForm
      title="Create your account"
      submitLabel="Create account"
      fields={[
        { name: 'name', label: 'Name', type: 'text', autoComplete: 'name' },
        { name: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
        { name: 'password', label: 'Password (8+ characters)', type: 'password', autoComplete: 'new-password' },
      ]}
      onSubmit={async (v) => { await register(v.name, v.email, v.password); router.visit('/'); }}
      footer={{ text: 'Already registered?', to: '/login', link: 'Log in' }}
    />
  );
}
