import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { prisma } from '@/lib/prisma';
import { ensureUserRecord } from '@/lib/user-sync';

export async function GET() {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  const userId = user?.id;

  if (userId) {
    await ensureUserRecord({ id: userId, email: user?.email ?? '', name: user?.user_metadata?.full_name ?? null });
  }

  if (!userId) {
    return NextResponse.json({ error: '認証が必要です' }, { status: 401 });
  }

  const menus = await prisma.practiceMenu.findMany({
    where: { userId },
    orderBy: { createdAt: 'asc' },
  });

  return NextResponse.json({ menus });
}

export async function POST(request: Request) {
  try {
    const supabase = await createServerSupabaseClient();
    const { data: { user } } = await supabase.auth.getUser();
    const userId = user?.id;

    if (userId) {
      await ensureUserRecord({ id: userId, email: user?.email ?? '', name: user?.user_metadata?.full_name ?? null });
    }

    if (!userId) {
      return NextResponse.json({ error: '認証が必要です' }, { status: 401 });
    }

    const body = await request.json();
    const title = body.title as string | undefined;
    const description = body.description as string | undefined;

    if (!title) {
      return NextResponse.json({ error: 'タイトルは必須です' }, { status: 400 });
    }

    const menu = await prisma.practiceMenu.create({
      data: {
        userId,
        title,
        description: description ?? '',
        category: 'custom',
        isDefault: false,
      },
    });

    return NextResponse.json({ menu });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'メニューの作成に失敗しました' }, { status: 500 });
  }
}
