"use client";

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getSkillProfile } from '@/lib/skill-profile';
import { practiceCatalog } from '@/lib/practice-catalog';
import { addSkillProgress, readSkillProgress, writeSkillProgress } from '@/lib/skill-progress';
import { getPracticeGains } from '@/lib/practice-gains';

export default function DashboardPage() {
  const router = useRouter();
  const [todos, setTodos] = useState<any[]>([]);
  const [menus, setMenus] = useState<any[]>([]);
  const [tip, setTip] = useState('');
  const [experience, setExperience] = useState(120);
  const [survey, setSurvey] = useState<{ experienceLevel?: string; skillRatings?: Record<string, number> } | null>(null);
  const [customTitle, setCustomTitle] = useState('');
  const [customDescription, setCustomDescription] = useState('');
  const [geminiInput, setGeminiInput] = useState('');
  const [geminiReply, setGeminiReply] = useState('');
  const [geminiLoading, setGeminiLoading] = useState(false);
  const [skillProgress, setSkillProgress] = useState<Record<string, number>>({});

  useEffect(() => {
    fetch('/api/tips')
      .then((res) => res.json())
      .then((data) => setTip(data.tip || ''));

    fetch('/api/todos')
      .then((res) => res.json())
      .then((data) => setTodos(data.todos || []));

    fetch('/api/practice-menus')
      .then((res) => res.json())
      .then((data) => setMenus(data.menus || []));

    fetch('/api/survey')
      .then((res) => res.json())
      .then((data) => setSurvey(data.survey || null));

    setSkillProgress(readSkillProgress());
  }, []);

  const profile = useMemo(() => getSkillProfile(survey), [survey]);
  const totalXp = useMemo(() => {
    const skillXp = Object.values(skillProgress).reduce((sum, value) => sum + value, 0);
    return todos.filter((todo) => todo.isCompleted).reduce((sum, todo) => sum + (todo.practiceMenu?.xp || 20), 0) + experience + profile.totalXp + skillXp;
  }, [todos, experience, profile.totalXp, skillProgress]);

  const level = Math.floor(totalXp / 100) + 1;
  const recommendedMenus = useMemo(() => {
    const focus = profile.focusSkills.join(' ');
    const progressKeys = Object.keys(skillProgress);
    const base = [...practiceCatalog, ...menus.map((menu) => ({
      ...menu,
      id: menu.id,
      title: menu.title,
      category: menu.category || 'custom',
      difficulty: menu.difficulty || 'beginner',
      description: menu.description || 'ユーザー追加メニュー',
      tags: menu.tags || [],
      xp: menu.xp || 20,
    }))];

    return base
      .map((menu) => {
        const title = menu.title ?? '';
        const description = menu.description ?? '';
        const category = menu.category ?? '';
        const difficultyBoost = menu.difficulty === 'advanced' ? 0.8 : menu.difficulty === 'intermediate' ? 0.4 : 0.2;
        const focusBoost = focus && (title + description + category).includes(focus.split(' ')[0] || '') ? 1.2 : 0;
        const skillBoost = profile.skills.some((skill) => title.includes(skill.label) || description.includes(skill.label)) ? 0.6 : 0;
        const progressBoost = progressKeys.some((key) => (title + description).toLowerCase().includes(key.toLowerCase())) ? 0.8 : 0;
        const score = (title.includes('線') ? 1.2 : 0) + (title.includes('パース') ? 1.1 : 0) + (title.includes('クロッキー') ? 1.3 : 0) + (title.includes('配色') ? 1.1 : 0) + (title.includes('陰影') ? 1.1 : 0) + difficultyBoost + focusBoost + skillBoost + progressBoost + (profile.experienceLevel === 'advanced' ? 0.6 : 0.2);

        return { ...menu, score };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 10);
  }, [menus, profile.experienceLevel, profile.focusSkills, profile.skills, skillProgress]);

  const toggleTodo = async (todoId: string, isCompleted: boolean) => {
    const todo = todos.find((item) => item.id === todoId);
    if (todo && isCompleted) {
      const gains = getPracticeGains(todo.title || todo.practiceMenu?.title || '');
      const nextProgress = addSkillProgress(skillProgress, gains);
      setSkillProgress(nextProgress);
      writeSkillProgress(nextProgress);
    }

    await fetch(`/api/todos/${todoId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isCompleted }),
    });

    setTodos((prev) => prev.map((todo) => (todo.id === todoId ? { ...todo, isCompleted, completedAt: new Date().toISOString() } : todo)));
  };

  const addTodoFromRecommendation = async (menu: { title: string; description?: string; xp?: number; category?: string }) => {
    const response = await fetch('/api/todos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: menu.title, practiceMenuId: `recommend-${menu.title}`, description: menu.description }),
    });

    const data = await response.json();
    if (data.todo) {
      setTodos((prev) => [...prev, data.todo]);
    }
  };

  const createCustomMenu = async () => {
    if (!customTitle.trim()) return;

    const response = await fetch('/api/practice-menus', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: customTitle, description: customDescription }),
    });

    const data = await response.json();
    if (data.menu) {
      setMenus((prev) => [...prev, data.menu]);
      setCustomTitle('');
      setCustomDescription('');
    }
  };

  const askGemini = async () => {
    if (!geminiInput.trim()) return;

    setGeminiLoading(true);
    setGeminiReply('');

    try {
      const response = await fetch('/api/gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: geminiInput,
          context: {
            experience,
            todoCount: todos.length,
            menuCount: menus.length,
          },
        }),
      });

      const data = await response.json();
      setGeminiReply(data.reply || 'Gemini からの返答がありませんでした。');
      setGeminiInput('');
    } catch {
      setGeminiReply('Gemini 連携でエラーが発生しました。');
    } finally {
      setGeminiLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 p-6 text-slate-100">
      <div className="mx-auto flex max-w-6xl flex-col gap-6">
        <header className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-cyan-400">Illustration Growth</p>
              <h1 className="mt-2 text-3xl font-semibold">今日の学習プラン</h1>
              <p className="mt-2 text-slate-400">自分に合った練習メニューを継続して積み上げましょう。</p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => router.push('/survey')} className="rounded-full border border-cyan-500/40 px-4 py-2 text-sm text-cyan-300">アンケートをやり直す</button>
              <button onClick={() => { document.cookie = 'illust-user=; path=/; max-age=0'; router.push('/auth'); }} className="rounded-full border border-slate-700 px-4 py-2 text-sm text-slate-300">ログアウト</button>
            </div>
          </div>
        </header>

        <section className="grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
            <p className="text-sm text-slate-400">今日の豆知識</p>
            <p className="mt-2 text-lg font-medium">{tip || '今日の豆知識を読み込み中です。'}</p>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
            <p className="text-sm text-slate-400">総経験値</p>
            <p className="mt-2 text-3xl font-semibold">{totalXp} XP</p>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
            <p className="text-sm text-slate-400">レベル</p>
            <p className="mt-2 text-3xl font-semibold">Lv.{level}</p>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">今日のToDo</h2>
              <span className="text-sm text-slate-400">{todos.filter((todo) => todo.isCompleted).length}/{todos.length} 完了</span>
            </div>
            <div className="mt-4 space-y-3">
              {todos.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-700 p-4 text-sm text-slate-400">
                  まずは練習メニューを追加して、今日の練習を始めましょう。
                </div>
              ) : (
                todos.map((todo) => (
                  <label key={todo.id} className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-800 bg-slate-950/70 p-4">
                    <div>
                      <p className="font-medium">{todo.title || todo.practiceMenu?.title}</p>
                      <p className="text-sm text-slate-400">{todo.practiceMenu?.description || 'おすすめ練習'}</p>
                    </div>
                    <input type="checkbox" checked={todo.isCompleted} onChange={() => toggleTodo(todo.id, !todo.isCompleted)} className="h-5 w-5 rounded border-slate-700 bg-slate-900" />
                  </label>
                ))
              )}
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6">
              <h2 className="text-xl font-semibold">おすすめ練習</h2>
              <p className="mt-2 text-sm text-slate-400">{profile.summary}</p>
              <div className="mt-4 space-y-3">
                {recommendedMenus.map((menu, index) => (
                  <button key={menu.id} type="button" onClick={() => addTodoFromRecommendation(menu)} className="w-full rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-left hover:border-cyan-500">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-medium">{index + 1}. {menu.title}</p>
                      <span className="rounded-full border border-cyan-500/30 px-2 py-1 text-xs text-cyan-300">おすすめ度 {Math.round(menu.score * 10)} / 100</span>
                    </div>
                    <p className="mt-1 text-sm text-slate-400">{menu.description}</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <span className="rounded-full bg-slate-800 px-2 py-1 text-[11px] text-slate-400">{menu.category}</span>
                      <span className="rounded-full bg-slate-800 px-2 py-1 text-[11px] text-slate-400">{menu.difficulty}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6">
              <h2 className="text-xl font-semibold">ユーザー独自メニュー</h2>
              <div className="mt-4 space-y-3">
                <input value={customTitle} onChange={(e) => setCustomTitle(e.target.value)} placeholder="例: 先生の動画を見る" className="w-full rounded-xl border border-slate-700 bg-slate-950/70 p-3 text-sm" />
                <textarea value={customDescription} onChange={(e) => setCustomDescription(e.target.value)} placeholder="内容を入力" className="w-full rounded-xl border border-slate-700 bg-slate-950/70 p-3 text-sm" rows={3} />
                <button onClick={createCustomMenu} className="rounded-full bg-cyan-500 px-4 py-2 text-sm font-semibold text-slate-950">メニューを追加</button>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6">
              <h2 className="text-xl font-semibold">能力レーダー</h2>
              <div className="mt-4 flex justify-center">
                <svg viewBox="0 0 220 220" className="h-56 w-56">
                  {[1, 2, 3, 4, 5].map((level) => (
                    <polygon key={level} points="110,110 110,110" className="fill-none stroke-slate-700" />
                  ))}
                  {profile.skills.map((skill, index) => {
                    const angle = (Math.PI * 2 * index) / profile.skills.length - Math.PI / 2;
                    const radius = (skill.value / 5) * 80;
                    const x = 110 + Math.cos(angle) * radius;
                    const y = 110 + Math.sin(angle) * radius;
                    const labelX = 110 + Math.cos(angle) * 95;
                    const labelY = 110 + Math.sin(angle) * 95;
                    return (
                      <g key={skill.key}>
                        <line x1="110" y1="110" x2={x} y2={y} stroke="#334155" />
                        <circle cx={x} cy={y} r="4" fill="#22d3ee" />
                        <text x={labelX} y={labelY} textAnchor="middle" dominantBaseline="middle" fontSize="10" fill="#cbd5e1">{skill.label}</text>
                      </g>
                    );
                  })}
                  <polygon points={profile.skills.map((skill, index) => {
                    const angle = (Math.PI * 2 * index) / profile.skills.length - Math.PI / 2;
                    const radius = (skill.value / 5) * 80;
                    return `${110 + Math.cos(angle) * radius},${110 + Math.sin(angle) * radius}`;
                  }).join(' ')} fill="rgba(34,211,238,0.25)" stroke="#22d3ee" strokeWidth="2" />
                </svg>
              </div>
              <p className="mt-3 text-sm text-slate-400">{profile.experienceLevel === 'beginner' ? '未経験のため、基礎項目を 1 で均等に配置しています。' : `現在の評価に基づく ${profile.focusSkills.join(' / ')} の強化が優先です。`}</p>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6">
              <h2 className="text-xl font-semibold">Gemini AIアシスタント</h2>
              <p className="mt-2 text-sm text-slate-400">今日の練習計画や学習の悩みを相談できます。API キー追加後に有効になります。</p>
              <div className="mt-4 space-y-3">
                <textarea value={geminiInput} onChange={(e) => setGeminiInput(e.target.value)} placeholder="例: 今日は線画を伸ばしたいです" className="w-full rounded-xl border border-slate-700 bg-slate-950/70 p-3 text-sm" rows={3} />
                <button onClick={askGemini} disabled={geminiLoading} className="rounded-full bg-cyan-500 px-4 py-2 text-sm font-semibold text-slate-950 disabled:cursor-not-allowed disabled:opacity-60">
                  {geminiLoading ? '考え中...' : '相談する'}
                </button>
                {geminiReply && <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-sm text-slate-300">{geminiReply}</div>}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6">
              <h2 className="text-xl font-semibold">成長状況</h2>
              <div className="mt-4 space-y-3">
                {['線画', '色彩', '構図', '人物'].map((skill) => (
                  <div key={skill}>
                    <div className="mb-1 flex justify-between text-sm">
                      <span>{skill}</span>
                      <span>Lv.{Math.floor((experience % 100) / 25) + 1}</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-800">
                      <div className="h-2 rounded-full bg-cyan-500" style={{ width: `${Math.min(100, ((experience % 100) / 25) * 20)}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
