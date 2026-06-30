"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';

const experienceOptions = [
  { value: 'beginner', label: '全く未経験' },
  { value: 'some', label: '少し経験がある' },
  { value: 'advanced', label: '結構経験がある' },
];

const beginnerSkills = ['人物', '顔', '手', 'ポーズ', '色塗り', '背景', '立体感'];
const advancedSkills = ['線画', '明暗', '色彩', '配色', 'ライティング', '構図', 'パース', '背景', '質感表現', '人体', '骨格理解', '筋肉理解', 'デフォルメ', 'キャラクターデザイン', '衣装デザイン', '空気遠近法', '物体の立体感', '情報整理', '視線誘導', 'ストーリー性'];
const desiredTopics = ['女の子', '男性', '背景', '動物', 'メカ', 'ファンタジー', '漫画', '一枚絵', 'SDキャラ', 'アニメ塗り', '厚塗り', '水彩風'];

export default function SurveyPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [experienceLevel, setExperienceLevel] = useState('beginner');
  const [skillRatings, setSkillRatings] = useState<Record<string, number>>({});
  const [selectedTopics, setSelectedTopics] = useState<string[]>([]);
  const [goals, setGoals] = useState('');

  const skills = experienceLevel === 'advanced' ? advancedSkills : experienceLevel === 'some' ? beginnerSkills : [];

  const handleSkillChange = (skill: string, value: number) => {
    setSkillRatings((prev) => ({ ...prev, [skill]: value }));
  };

  const toggleTopic = (topic: string) => {
    setSelectedTopics((prev) => (prev.includes(topic) ? prev.filter((item) => item !== topic) : [...prev, topic]));
  };

  const handleSubmit = async () => {
    const storedUser = localStorage.getItem('illust-user');
    const parsedUser = storedUser ? JSON.parse(storedUser) : null;

    await fetch('/api/survey', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: parsedUser?.id || 'demo-user',
        experienceLevel,
        skillRatings,
        desiredTopics: selectedTopics,
        goals,
      }),
    });

    router.push('/dashboard');
  };

  return (
    <main className="min-h-screen bg-slate-950 p-6 text-slate-100">
      <div className="mx-auto max-w-3xl rounded-2xl border border-slate-800 bg-slate-900/80 p-8">
        <p className="text-sm uppercase tracking-[0.3em] text-cyan-400">Step {step} / 3</p>
        <h1 className="mt-2 text-3xl font-semibold">イラストの基礎を知りましょう</h1>

        {step === 1 && (
          <div className="mt-6 space-y-4">
            <p className="text-slate-400">まずはあなたの経験を選んでください。</p>
            <div className="space-y-3">
              {experienceOptions.map((option) => (
                <button key={option.value} onClick={() => { setExperienceLevel(option.value); setStep(2); }} className="flex w-full items-center justify-between rounded-xl border border-slate-800 bg-slate-950/70 p-4 text-left hover:border-cyan-500">
                  <span>{option.label}</span>
                  <span className="text-cyan-400">→</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="mt-6 space-y-6">
            {skills.length === 0 ? (
              <div>
                <p className="text-slate-400">未経験のため、スキル診断はスキップして目標設定に進みます。</p>
                <button onClick={() => setStep(3)} className="mt-4 rounded-full bg-cyan-500 px-5 py-2 text-sm font-semibold text-slate-950">次へ</button>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-slate-400">各項目を5段階で評価してください。</p>
                {skills.map((skill) => (
                  <div key={skill}>
                    <label className="mb-2 block text-sm text-slate-300">{skill}</label>
                    <input type="range" min="1" max="5" value={skillRatings[skill] ?? 3} onChange={(e) => handleSkillChange(skill, Number(e.target.value))} className="w-full accent-cyan-500" />
                    <div className="mt-1 text-right text-sm text-slate-400">{skillRatings[skill] ?? 3}/5</div>
                  </div>
                ))}
                <button onClick={() => setStep(3)} className="rounded-full bg-cyan-500 px-5 py-2 text-sm font-semibold text-slate-950">次へ</button>
              </div>
            )}
          </div>
        )}

        {step === 3 && (
          <div className="mt-6 space-y-6">
            <div>
              <p className="text-slate-400">描けるようになりたいものを選んでください。</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {desiredTopics.map((topic) => (
                  <button key={topic} onClick={() => toggleTopic(topic)} className={`rounded-full border px-4 py-2 text-sm ${selectedTopics.includes(topic) ? 'border-cyan-500 bg-cyan-500/20 text-cyan-300' : 'border-slate-700 bg-slate-950/70 text-slate-300'}`}>
                    {topic}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm text-slate-300">目標</label>
              <textarea value={goals} onChange={(e) => setGoals(e.target.value)} placeholder="例: 1ヶ月で背景を描けるようになりたい" className="w-full rounded-xl border border-slate-700 bg-slate-950/70 p-3 text-slate-100" rows={4} />
            </div>

            <button onClick={handleSubmit} className="rounded-full bg-cyan-500 px-5 py-2 text-sm font-semibold text-slate-950">完了してダッシュボードへ</button>
          </div>
        )}
      </div>
    </main>
  );
}
