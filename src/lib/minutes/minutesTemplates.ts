export function buildMinutesPrompt(transcription: string): string {
  return `以下の会議の文字起こしテキストから議事録を作成してください。
必ず以下のJSON形式のみで出力し、説明文や前置きは一切含めないでください。

{
  "discussedTopics": ["議題1", "議題2", ...],
  "decisions": ["決定事項1", "決定事項2", ...],
  "nextActions": [
    { "task": "タスク内容", "assignee": "担当者名（不明な場合は省略）", "dueDate": "期日（不明な場合は省略）" }
  ]
}

文字起こしテキスト:
${transcription}`
}
