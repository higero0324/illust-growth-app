"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

export default function AuthPage() {
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'signup'>('signup');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState('');

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    const response = await fetch('/api/auth/supabase', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mode,
        name,
        email: email.trim(),
        password,
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      setMessage(data.error || 'エラーが発生しました');
      return;
    }

    if (data.needsEmailConfirmation) {
      setMessage(data.message || '登録は完了しました。メール確認後にログインしてください。');
      return;
    }

    const supabase = createClient();
    await supabase.auth.getSession();
    localStorage.setItem('illust-user', JSON.stringify(data.user || { email }));
    setMessage(mode === 'signup' ? '登録が完了しました' : 'ログインしました');
    router.push('/survey');
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 p-6 text-slate-100">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900/80 p-8 shadow-2xl shadow-slate-950/40">
        <div className="mb-6 flex gap-2 rounded-full border border-slate-800 bg-slate-950/70 p-1">
          <button onClick={() => setMode('signup')} className={`flex-1 rounded-full px-3 py-2 text-sm ${mode === 'signup' ? 'bg-cyan-500 text-slate-950' : 'text-slate-400'}`}>サインアップ</button>
          <button onClick={() => setMode('login')} className={`flex-1 rounded-full px-3 py-2 text-sm ${mode === 'login' ? 'bg-cyan-500 text-slate-950' : 'text-slate-400'}`}>ログイン</button>
        </div>

        <h1 className="text-2xl font-semibold">イラスト上達プラン</h1>
        <p className="mt-2 text-sm text-slate-400">あなたに最適な練習メニューを、毎日の学習に変えます。</p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {mode === 'signup' && (
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="表示名" className="w-full rounded-xl border border-slate-700 bg-slate-950/70 p-3" />
          )}
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="メールアドレス" className="w-full rounded-xl border border-slate-700 bg-slate-950/70 p-3" />
          <div className="relative">
            <input type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="パスワード" className="w-full rounded-xl border border-slate-700 bg-slate-950/70 p-3" />
            <button type="button" onClick={() => setShowPassword((prev) => !prev)} className="absolute right-3 top-3 text-sm text-cyan-400">{showPassword ? '非表示' : '表示'}</button>
          </div>
          {mode === 'signup' && (
            <input type={showPassword ? 'text' : 'password'} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="確認用パスワード" className="w-full rounded-xl border border-slate-700 bg-slate-950/70 p-3" />
          )}
          {mode === 'signup' && password && <p className="text-sm text-slate-400">強度: {password.length >= 8 ? '強い' : 'もう少し'}</p>}
          <button type="submit" className="w-full rounded-full bg-cyan-500 px-4 py-3 font-semibold text-slate-950">{mode === 'signup' ? '登録する' : 'ログイン'}</button>
        </form>

        {message && <p className="mt-4 text-sm text-cyan-400">{message}</p>}
      </div>
    </main>
  );
}
