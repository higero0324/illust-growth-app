import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { ensureUserRecord } from '@/lib/user-sync';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const forbiddenDomains = ['example.com', 'example.org', 'example.net', 'mailinator.com'];
    const domain = email.split('@')[1];

    if (!email || !email.includes('@') || (domain && forbiddenDomains.includes(domain))) {
      return NextResponse.json({ error: '実際のメールアドレスを入力してください。example.com などの予約ドメインは使えません。' }, { status: 400 });
    }

    const supabase = await createServerSupabaseClient();

    if (body.mode === 'signup') {
      const { data, error } = await supabase.auth.signUp({
        email,
        password: body.password,
        options: { data: { full_name: body.name } },
      });

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }

      if (data.user) {
        await ensureUserRecord({
          id: data.user.id,
          email: data.user.email ?? body.email,
          name: data.user.user_metadata?.full_name ?? body.name,
        });
      }

      let session = data.session;
      if (!session) {
        const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password: body.password,
        });
        session = signInData.session;
        if (signInError) {
          return NextResponse.json({
            user: data.user,
            needsEmailConfirmation: true,
            message: '登録は完了しました。メール確認後にログインしてください。',
          });
        }
      }

      return NextResponse.json({
        user: data.user,
        session,
        needsEmailConfirmation: false,
      });
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password: body.password,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    if (data.user) {
      await ensureUserRecord({
        id: data.user.id,
        email: data.user.email ?? body.email,
        name: data.user.user_metadata?.full_name ?? null,
      });
    }

    return NextResponse.json({ user: data.user });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Supabase 認証に失敗しました' }, { status: 500 });
  }
}
