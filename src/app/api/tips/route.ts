import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { prisma } from '@/lib/prisma';
import { ensureUserRecord } from '@/lib/user-sync';

const tips = [
  '線画は最初に軽い圧で形を決めると、後から修正しやすくなります。',
  '色彩は 3 色以内で統一すると、まとまりのある絵になりやすいです。',
  'パースを意識すると、奥行きのある背景が描きやすくなります。',
  '構図は主役の位置を少しずらすだけで、見栄えが大きく変わります。',
  '光と影を1つだけ決めると、立体感が出しやすくなります。',
];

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

  const today = new Date().toISOString().slice(0, 10);
  const existing = await prisma.dailyTip.findUnique({ where: { userId_date: { userId, date: today } } });

  if (existing) {
    return NextResponse.json({ tip: existing.content });
  }

  const tip = tips[Math.floor(Math.random() * tips.length)];
  await prisma.dailyTip.create({ data: { userId, date: today, content: tip } });

  return NextResponse.json({ tip });
}
