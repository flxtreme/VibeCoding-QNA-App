'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AdminService } from '@/app/(shared)/services';
import Section from '@/app/(shared)/components/Section';
import Button from '@/app/(shared)/components/Button';

export default function Login() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  const handleLogin = async () => {
    try {
      const success = await AdminService.login(username, password);
      if (success) {
        await AdminService.setLoggedIn(true);
        router.push('/');
      } else {
        setError('Invalid username or password');
      }
    } catch (err) {
      setError('Login failed');
      console.error('Login error:', err);
    }
  };

  const handleCreateAdmin = async () => {
    if (!username || !password) {
      setError('Username and password are required');
      return;
    }
    try {
      await AdminService.create({ username, password });
      await AdminService.setLoggedIn(true);
      router.push('/');
    } catch (err: any) {
      setError(err.message || 'Failed to create admin');
      console.error('Create admin error:', err);
    }
  };

  return (
    <Section>
      <div className="max-w-md mx-auto bg-white dark:bg-slate-800 p-8 rounded-lg shadow">
        <h1 className="text-2xl font-bold mb-6 text-center">Admin Login</h1>
        
        {error && (
          <div className="mb-4 p-3 bg-red-100 dark:bg-red-900/30 border border-red-500 rounded text-red-700 dark:text-red-300 text-sm">
            {error}
          </div>
        )}

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">
              Username
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              placeholder="Enter username"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              placeholder="Enter password"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  if (isCreating) {
                    handleCreateAdmin();
                  } else {
                    handleLogin();
                  }
                }
              }}
            />
          </div>

          <div className="flex gap-2">
            <Button variant="primary" onClick={handleLogin} className="flex-1">
              Login
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                setIsCreating(!isCreating);
                setError('');
              }}
              className="flex-1"
            >
              {isCreating ? 'Cancel' : 'Create Admin'}
            </Button>
          </div>

          {isCreating && (
            <Button variant="primary" onClick={handleCreateAdmin} className="w-full">
              Create New Admin
            </Button>
          )}

          <Button variant="tertiary" onClick={() => router.push('/')} className="w-full">
            Back to Home
          </Button>
        </div>
      </div>
    </Section>
  );
}

