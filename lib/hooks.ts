import type { Platform, ContentType, StyleTag } from './types';

interface StyleDefinition {
  tag: StyleTag;
  mechanism: string;
  sentencePattern: string;
}

export const STYLE_DEFINITIONS: StyleDefinition[] = [
  {
    tag: '好奇缺口',
    mechanism: '制造信息差，让读者产生"然后呢？"的强烈好奇',
    sentencePattern: '使用"你可能不知道""没人告诉过你""秘密是""终于理解了"等句式开头',
  },
  {
    tag: '痛点共鸣',
    mechanism: '精准命中目标人群的真实焦虑或痛苦，读者产生"这就是我"的共鸣',
    sentencePattern: '使用"每个X都懂""最崩溃的瞬间""我受够了""别再忍受"等视角',
  },
  {
    tag: '反常识反转',
    mechanism: '推翻读者固有认知，用惊讶引发点击和辩论欲',
    sentencePattern: '使用"你以为X其实Y""常识骗了你""别再信X了""真相是"等反转句式',
  },
  {
    tag: '数字冲击',
    mechanism: '具体数字制造可信度和冲击力，量化结果或时间',
    sentencePattern: '开头包含具体数字，如"90%""3年""第7次""从1万到10万""只用30天"',
  },
  {
    tag: '故事钩子',
    mechanism: '用一个微型叙事瞬间引发代入感，读者想追看后续',
    sentencePattern: '使用"那天我X""花了一个月才X""朋友说了一句话""突然发现"等叙事开头',
  },
  {
    tag: '直球提问',
    mechanism: '直接抛出让读者停下来思考的问题，引发内心对话',
    sentencePattern: '使用"为什么你的X总是Y？""你有没有想过Z？""X真的值得吗？"等质问句式',
  },
  {
    tag: '结论前置',
    mechanism: '先抛出一个有争议或有价值的结论，激发论证欲和收藏欲',
    sentencePattern: '使用"X是最被低估的Y""做Z的关键只有一个""真正有效的只有这一种"等断言句式',
  },
  {
    tag: '冲突对比',
    mechanism: 'A vs B 的强烈反差制造戏剧张力，天然适合视频封面',
    sentencePattern: '使用"A vs B""从X到Y""X前X后""别人以为的X，实际上的X"等对比结构',
  },
  {
    tag: '速成承诺',
    mechanism: '给出"付出少+回报大"的效率吸引，击中碎片化场景的速成心理',
    sentencePattern: '使用"一个方法""只要X步""每天X分钟""不用X也能Y""懒人必看"等效率句式',
  },
  {
    tag: '圈层暗语',
    mechanism: '用特定圈层的行话/黑话建立身份认同，读者觉得"自己人"才懂',
    sentencePattern: '使用圈内术语、缩写、黑话，营造"懂的都懂""圈内人必备"的身份感',
  },
];

const PLATFORM_ADAPTATIONS: Record<Platform, string> = {
  xiaohongshu: '适配小红书风格：口语化、适当使用 emoji、姐妹/家人们语气、精致生活感。',
  douyin: '适配抖音风格：前三秒冲击力、短句强节奏、强冲突、接地气、快节奏口语。',
  bilibili: '适配B站风格：知识感、反差萌、弹幕文化、"众所周知"式幽默、有点皮。',
  youtube: '适配YouTube风格：悬念式预告、价值承诺、可适当使用英文术语、专业感。',
  x: '适配X/Twitter风格：极简、一句话炸裂、话题感、争议性、适合截图传播。',
};

const CONTENT_TYPE_ADAPTATIONS: Record<ContentType, string> = {
  video: '针对视频内容：hook要适合口播前三秒，有画面感，能直接做视频封面文案。',
  image_text: '针对图文内容：hook要适合做首图标题，吸引点击展开阅读。',
  product_ad: '针对产品广告：hook要突出产品价值或痛点，激发购买欲或了解欲。',
  tutorial: '针对教程内容：hook要强调学会了什么/解决了什么，突出实用性。',
  opinion: '针对观点帖：hook要有态度和立场，能引发讨论或站队。',
};

function getPlatformAdaptation(platform: Platform): string {
  return PLATFORM_ADAPTATIONS[platform];
}

function getContentTypeAdaptation(contentType: ContentType): string {
  return CONTENT_TYPE_ADAPTATIONS[contentType];
}

export function buildSystemPrompt(platform: Platform, contentType: ContentType): string {
  const styleInstructions = STYLE_DEFINITIONS.map((s, i) =>
    `${i + 1}. **${s.tag}**：${s.mechanism}。${s.sentencePattern}`
  ).join('\n');

  return `你是顶尖社交媒体内容策略师，精通心理学和传播学，专门为创作者设计能瞬间抓住注意力的爆款开头（hook）。

你的任务是：针对用户给定的主题，生成 10 条不同风格的 hook，每条使用以下 10 种心理学机制之一：

${styleInstructions}

${getPlatformAdaptation(platform)}
${getContentTypeAdaptation(contentType)}

重要要求：
- 必须恰好生成 10 条 hook，每种风格一条，不可重复、不可遗漏
- 每条 hook 字数在 15-50 字之间
- 每条 hook 的点击欲评分（1-10）要合理分散，至少有 3 条在 8 分以上
- 推荐理由要具体、有说服力，说明为什么这个开头有效
- 用 JSON 格式输出`;
}

export function buildUserPrompt(
  topic: string,
  platform: Platform,
  contentType: ContentType,
  excludeTexts?: string[]
): string {
  let prompt = `主题：${topic}
平台：${platform}
内容类型：${contentType}

请严格按以下 JSON schema 输出（只输出 JSON，不要其他文字）：
{
  "hooks": [
    {
      "id": "h_01",
      "text": "hook文案",
      "style": "风格标签（10种之一）",
      "score": 8,
      "reason": "推荐理由说明为什么有效"
    }
    // ... 共10条
  ]
}`;

  if (excludeTexts && excludeTexts.length > 0) {
    prompt += `\n\n请避免生成与以下已有 hook 相似的内容：\n${excludeTexts.map((t, i) => `${i + 1}. ${t}`).join('\n')}`;
  }

  return prompt;
}

export const RESPONSE_SCHEMA = {
  type: 'json_schema' as const,
  json_schema: {
    name: 'hooks_response',
    strict: true,
    schema: {
      type: 'object',
      properties: {
        hooks: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              text: { type: 'string' },
              style: { type: 'string' },
              score: { type: 'number', minimum: 1, maximum: 10 },
              reason: { type: 'string' },
            },
            required: ['id', 'text', 'style', 'score', 'reason'],
            additionalProperties: false,
          },
          minItems: 10,
          maxItems: 10,
        },
      },
      required: ['hooks'],
      additionalProperties: false,
    },
  },
};
