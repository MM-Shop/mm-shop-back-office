import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { FormField } from '@/components/form/FormField';

export default function LoginPage() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (isAuthenticated) return <Navigate to="/admin" replace />;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!username || !password) return;
    setLoading(true);
    setError(null);
    try {
      await login(username, password);
      navigate('/admin', { replace: true });
    } catch {
      setError('Invalid username or password.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-6 bg-cream-50">
      <div className="w-full max-w-sm">
        <div className="flex items-center gap-2 mb-8 justify-center">
          <div
            className="h-10 w-10 rounded-full grid place-items-center"
            style={{ background: 'var(--accent)' }}
            aria-hidden="true"
          >
            <span className="font-display text-cream-50 text-xl leading-none">m</span>
          </div>
          <span className="font-display text-2xl tracking-tight">MM Shop · Admin</span>
        </div>
        <div className="rounded-2xl border border-cream-200 bg-cream-50 shadow-card p-6">
          <h1 className="font-display text-3xl mb-1">Sign in</h1>
          <p className="text-sm text-ink-600 mb-6">Enter your admin credentials.</p>
          <form onSubmit={onSubmit} className="flex flex-col gap-4">
            <FormField label="Username" required>
              <Input
                autoFocus
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </FormField>
            <FormField label="Password" required>
              <Input
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </FormField>
            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50/50 px-3 py-2 text-sm text-red-700">
                {error}
              </div>
            )}
            <Button type="submit" variant="accent" size="lg" disabled={loading}>
              {loading ? 'Signing in…' : 'Sign in'}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
