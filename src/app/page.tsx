import Link from "next/link";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-slate-950 px-6 text-slate-100">
      <div className="max-w-3xl rounded-3xl border border-slate-800 bg-slate-900/80 p-10 shadow-2xl shadow-slate-950/40">
        <p className="text-sm uppercase tracking-[0.3em] text-cyan-400">Illustration Growth</p>
        <h1 className="mt-4 text-4xl font-semibold">イラストが上達する仕組みを提供する</h1>
        <p className="mt-4 text-lg text-slate-400">経験値・アンケート・練習履歴をもとに、あなたに最適な練習メニューを提案します。</p>
        <div className="mt-8 flex flex-wrap gap-4">
          <Link href="/auth" className="rounded-full bg-cyan-500 px-5 py-3 font-semibold text-slate-950">はじめる</Link>
          <Link href="/dashboard" className="rounded-full border border-slate-700 px-5 py-3 font-semibold text-slate-100">ダッシュボードを見る</Link>
        </div>
      </div>
    </main>
  );
}
