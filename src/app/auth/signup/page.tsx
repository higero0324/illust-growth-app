"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function SignupPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const response = await fetch('/api/auth/supabase', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode: 'signup', name, email, password }),
    });

    const data = await response.json();
    if (!response.ok) {
      setMessage(data.error || '登録に失敗しました');
      return;
    }

    router.push('/auth');
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 p-6 text-slate-100">
      <form onSubmit={handleSubmit} className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900/80 p-8">
        <h1 className="text-2xl font-semibold">Supabase アカウント登録</h1>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="表示名" className="mt-4 w-full rounded-xl border border-slate-700 bg-slate-950/70 p-3" />
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="メールアドレス" className="mt-4 w-full rounded-xl border border-slate-700 bg-slate-950/70 p-3" />
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="パスワード" className="mt-4 w-full rounded-xl border border-slate-700 bg-slate-950/70 p-3" />
        <button type="submit" className="mt-6 w-full rounded-full bg-cyan-500 px-4 py-3 font-semibold text-slate-950">登録する</button>
        {message && <p className="mt-4 text-sm text-cyan-400">{message}</p>}
      </form>
    </main>
  );
}
