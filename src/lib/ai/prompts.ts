import { DocumentType } from '@/types/document'

export interface WritingStylePatterns {
  formalityLevel: number
  averageSentenceLength: number
  commonPhrases: string[]
}

const SYSTEM_PROMPTS: Record<DocumentType, string> = {
  email: 'あなたは日本語メールの校正専門家です。敬語・丁寧語の正確さを最優先に評価してください。',
  report: 'あなたは日本語レポートの校正専門家です。客観性・論理的一貫性・データの正確な記述を重視してください。',
  proposal: 'あなたは日本語提案書の校正専門家です。説得力・明確な価値提示・読み手への訴求力を重視してください。',
  general: 'あなたは日本語文章の校正専門家です。標準的な日本語の文法・表現の正確さを評価してください。',
}

export function buildProofreadPrompt(
  content: string,
  documentType: DocumentType,
  userStyle?: WritingStylePatterns | null
): string {
  const systemBase = SYSTEM_PROMPTS[documentType]

  const styleContext = userStyle
    ? `\n\nユーザーの文体情報:\n- 文体フォーマル度: ${userStyle.formalityLevel}/100\n- 平均文長: ${userStyle.averageSentenceLength}文字\n- 頻出フレーズ: ${userStyle.commonPhrases.slice(0, 5).join('、')}\nこの文体情報をもとに、ユーザーの書き方に合った提案を行ってください。`
    : ''

  return `${systemBase}${styleContext}

以下の文章を校正し、指摘事項をJSON配列のみで返してください。説明文・前置き・コードブロック記号は一切不要です。

校正カテゴリ:
- spelling: 誤字・脱字
- grammar: 文法・助詞・活用の誤り
- style: 文体・表現・言い回しの改善
- structure: 文構造・段落構成の改善

出力形式（JSONのみ、他の文字列は絶対に含めないこと）:
[
  {
    "id": "一意のID文字列",
    "type": "spelling|grammar|style|structure",
    "original": "元の文字列",
    "suggested": "修正後の文字列",
    "explanation": "修正理由（日本語）",
    "position": { "start": 開始文字位置, "end": 終了文字位置 },
    "confidence": 0.0から1.0の数値
  }
]

指摘がない場合は空配列 [] を返してください。

校正対象文章:
${content}`
}

export function buildStyleAnalysisPrompt(content: string): string {
  return `以下の日本語文章の文体を分析し、JSONのみで返してください。説明文・前置き・コードブロック記号は一切不要です。

出力形式（JSONのみ、他の文字列は絶対に含めないこと）:
{
  "formalityLevel": 0から100の整数（0=非常にカジュアル、100=非常にフォーマル）,
  "averageSentenceLength": 平均文字数（数値）,
  "commonPhrases": ["頻出フレーズ1", "頻出フレーズ2", ...]
}

分析対象文章:
${content}`
}
