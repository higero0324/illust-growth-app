import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { prisma } from '@/lib/prisma';
import { ensureUserRecord } from '@/lib/user-sync';

export async function GET() {
  try {
    const supabase = await createServerSupabaseClient();
    const { data: { user } } = await supabase.auth.getUser();
    const userId = user?.id;

    if (!userId) {
      return NextResponse.json({ error: '認証が必要です' }, { status: 401 });
    }

    const survey = await prisma.survey.findUnique({
      where: { userId },
      select: {
        experienceLevel: true,
        skillRatings: true,
        desiredTopics: true,
        goals: true,
      },
    });

    return NextResponse.json({ survey });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'アンケート取得に失敗しました' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createServerSupabaseClient();
    const { data: { user } } = await supabase.auth.getUser();
    const userId = user?.id;

    if (!userId) {
      return NextResponse.json({ error: '認証が必要です' }, { status: 401 });
    }

    await ensureUserRecord({ id: userId, email: user?.email ?? '', name: user?.user_metadata?.full_name ?? null });

    const body = await request.json();

    const survey = await prisma.survey.upsert({
      where: { userId },
      update: {
        experienceLevel: body.experienceLevel,
        skillRatings: body.skillRatings ?? {},
        desiredTopics: body.desiredTopics ?? [],
        goals: body.goals ?? '',
      },
      create: {
        userId,
        experienceLevel: body.experienceLevel,
        skillRatings: body.skillRatings ?? {},
        desiredTopics: body.desiredTopics ?? [],
        goals: body.goals ?? '',
      },
    });

    return NextResponse.json({ survey });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'アンケート保存に失敗しました' }, { status: 500 });
  }
}
