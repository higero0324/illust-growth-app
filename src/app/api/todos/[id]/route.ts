import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { prisma } from '@/lib/prisma';

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const supabase = await createServerSupabaseClient();
    const { data: { user } } = await supabase.auth.getUser();
    const userId = user?.id;

    if (!userId) {
      return NextResponse.json({ error: '認証が必要です' }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();

    const todo = await prisma.todo.findUnique({ where: { id } });
    if (!todo || todo.userId !== userId) {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    }

    const updated = await prisma.todo.update({
      where: { id },
      data: {
        isCompleted: body.isCompleted,
        completedAt: body.isCompleted ? new Date() : null,
      },
    });

    return NextResponse.json({ todo: updated });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'ToDo更新に失敗しました' }, { status: 500 });
  }
}
