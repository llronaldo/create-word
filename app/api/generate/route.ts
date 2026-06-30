import { NextResponse } from 'next/server';
import OpenAI from 'openai';
import type { GenerateRequest, HookItem } from '@/lib/types';
import { buildSystemPrompt, buildUserPrompt } from '@/lib/hooks';
import { MAX_TOPIC_LENGTH } from '@/lib/constants';

export const runtime = 'nodejs';
export const maxDuration = 30;

export async function POST(request: Request) {
  // 1. Check API key
  const apiKey = process.env.DEEPSEEK_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      {
        error: '未配置 DeepSeek API Key。请在项目根目录 .env.local 中添加：\nDEEPSEEK_API_KEY=你的key\n\n获取 Key：https://platform.deepseek.com/api_keys',
        code: 'MISSING_KEY',
      },
      { status: 500 }
    );
  }

  // 2. Parse and validate request
  let body: GenerateRequest;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: '请求格式无效', code: 'INVALID_RESPONSE' },
      { status: 400 }
    );
  }

  const { topic, platform, contentType } = body;

  if (!topic || typeof topic !== 'string' || topic.trim().length === 0) {
    return NextResponse.json(
      { error: '请输入主题', code: 'INVALID_RESPONSE' },
      { status: 400 }
    );
  }

  if (topic.trim().length > MAX_TOPIC_LENGTH) {
    return NextResponse.json(
      { error: `主题不能超过 ${MAX_TOPIC_LENGTH} 字`, code: 'INVALID_RESPONSE' },
      { status: 400 }
    );
  }

  const validPlatforms = ['xiaohongshu', 'douyin', 'bilibili', 'youtube', 'x'];
  const validContentTypes = ['video', 'image_text', 'product_ad', 'tutorial', 'opinion'];

  if (!validPlatforms.includes(platform)) {
    return NextResponse.json(
      { error: '请选择有效的平台', code: 'INVALID_RESPONSE' },
      { status: 400 }
    );
  }

  if (!validContentTypes.includes(contentType)) {
    return NextResponse.json(
      { error: '请选择有效的内容类型', code: 'INVALID_RESPONSE' },
      { status: 400 }
    );
  }

  const sanitizedTopic = topic.trim();

  // 3. Call DeepSeek
  const client = new OpenAI({
    apiKey,
    baseURL: 'https://api.deepseek.com',
  });

  try {
    const completion = await client.chat.completions.create({
      model: 'deepseek-chat',
      messages: [
        { role: 'system', content: buildSystemPrompt(platform, contentType) },
        { role: 'user', content: buildUserPrompt(sanitizedTopic, platform, contentType) },
      ],
      response_format: { type: 'json_object' },
      temperature: 0.9,
      max_tokens: 4096,
    });

    const raw = completion.choices[0]?.message?.content;
    if (!raw) {
      return NextResponse.json(
        { error: '模型返回为空，请重试', code: 'API_ERROR' },
        { status: 500 }
      );
    }

    // 4. Parse and validate response
    let parsed: { hooks?: unknown[] };
    try {
      parsed = JSON.parse(raw);
    } catch {
      return NextResponse.json(
        { error: '模型返回格式异常，请重试', code: 'INVALID_RESPONSE' },
        { status: 500 }
      );
    }

    if (!parsed.hooks || !Array.isArray(parsed.hooks) || parsed.hooks.length === 0) {
      return NextResponse.json(
        { error: '模型未返回有效 hook，请重试', code: 'INVALID_RESPONSE' },
        { status: 500 }
      );
    }

    // 5. Normalize hooks with platform/context info
    const hooks: HookItem[] = parsed.hooks.slice(0, 10).map((h: any, i: number) => ({
      id: h.id || `h_${String(i + 1).padStart(2, '0')}`,
      text: typeof h.text === 'string' ? h.text : '',
      style: typeof h.style === 'string' ? h.style : '好奇缺口',
      score: typeof h.score === 'number' ? Math.max(1, Math.min(10, Math.round(h.score))) : 5,
      reason: typeof h.reason === 'string' ? h.reason : '点击欲评分基于心理触发力评估',
      platform,
      contentType,
    }));

    return NextResponse.json({
      hooks,
      generatedAt: Date.now(),
    });
  } catch (err: any) {
    const status = err?.status;
    if (status === 429) {
      return NextResponse.json(
        { error: '请求太频繁，请稍后再试', code: 'RATE_LIMIT' },
        { status: 429 }
      );
    }
    console.error('DeepSeek API error:', err);
    return NextResponse.json(
      { error: 'AI 服务暂时不可用，请稍后重试', code: 'API_ERROR' },
      { status: 500 }
    );
  }
}
