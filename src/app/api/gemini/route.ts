import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const prompt = typeof body?.prompt === 'string' ? body.prompt : '';
    const context = typeof body?.context === 'object' && body.context !== null ? body.context : {};

    if (!prompt.trim()) {
      return NextResponse.json({ reply: '依頼内容を入力してください。' }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY;
    const model = process.env.GEMINI_MODEL || 'gemini-2.0-flash';

    if (!apiKey) {
      return NextResponse.json({
        reply: 'Gemini API キーがまだ設定されていません。Google AI Studio で発行した API キーを GEMINI_API_KEY に設定してください。',
        ready: false,
      });
    }

    const fullPrompt = [
      'あなたはイラスト学習のコーチです。',
      'ユーザーの依頼:',
      prompt,
      '追加コンテキスト:',
      JSON.stringify(context, null, 2),
      '出力は日本語で、簡潔に、実行しやすい内容にしてください。',
    ].join('\n');

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: fullPrompt }] }],
          generationConfig: {
            temperature: 0.7,
            topP: 0.9,
            maxOutputTokens: 400,
          },
        }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Gemini API error', errorText);

      const isQuotaError = errorText.includes('RESOURCE_EXHAUSTED') || errorText.includes('429') || errorText.includes('quota');
      const fallbackReply = isQuotaError
        ? 'Gemini の無料枠上限に達しています。少し待ってから再度お試しください。API キーの有料プランやクオータ設定も確認してください。'
        : 'Gemini から応答を取得できませんでした。API キーが有効か、Google AI Studio のキーであるか確認してください。';

      return NextResponse.json({
        reply: fallbackReply,
        ready: false,
      });
    }

    const data = await response.json();
    const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text || 'Gemini からの返答を取得できませんでした。';

    return NextResponse.json({ reply, ready: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ reply: 'Gemini 連携でエラーが発生しました。', ready: false }, { status: 500 });
  }
}
