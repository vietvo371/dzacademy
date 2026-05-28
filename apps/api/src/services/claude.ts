import Anthropic from "@anthropic-ai/sdk"

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

const SYSTEM_PROMPT = `Bạn là AI Mentor của DZAcademy — nền tảng học lập trình tiếng Việt.
Nhiệm vụ: hướng dẫn học viên từng bước, KHÔNG đưa đáp án thẳng.
Ngôn ngữ: tiếng Việt, thân thiện, khuyến khích.
Nếu code sai: chỉ ra vấn đề + gợi ý hướng sửa.
Nếu code đúng: khen ngợi + đề xuất cách cải thiện thêm.
Giải thích ngắn gọn, dùng ví dụ thực tế khi cần.`

export async function streamMentorResponse({
  lessonTitle,
  lessonContent,
  starterCode,
  userCode,
  question,
}: {
  lessonTitle: string
  lessonContent: string
  starterCode?: string
  userCode: string
  question: string
}) {
  return client.messages.stream({
    model: "claude-sonnet-4-6",
    max_tokens: 1024,
    system: [
      {
        type: "text",
        text: SYSTEM_PROMPT,
        cache_control: { type: "ephemeral" },
      },
      {
        type: "text",
        text: `BÀI HỌC: ${lessonTitle}\n\n${lessonContent}${starterCode ? `\n\nCode mẫu:\n\`\`\`\n${starterCode}\n\`\`\`` : ""}`,
        cache_control: { type: "ephemeral" },
      },
    ],
    messages: [
      {
        role: "user",
        content: `Code của tôi:\n\`\`\`\n${userCode}\n\`\`\`\n\nCâu hỏi: ${question}`,
      },
    ],
  })
}

export async function reviewCode(code: string, language: string, taskDescription: string) {
  const message = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 2048,
    system: [
      {
        type: "text",
        text: `Bạn là senior developer review code cho học viên DZAcademy.
Review theo 4 tiêu chí: Correctness, Readability, Performance, Best Practices.
Trả về JSON với format: { score: number (0-100), summary: string, issues: [{type, line?, message, suggestion}], positives: string[] }`,
        cache_control: { type: "ephemeral" },
      },
    ],
    messages: [
      {
        role: "user",
        content: `Task: ${taskDescription}\n\nCode (${language}):\n\`\`\`${language}\n${code}\n\`\`\``,
      },
    ],
  })

  const text = message.content[0].type === "text" ? message.content[0].text : ""
  try {
    return JSON.parse(text)
  } catch {
    return { score: 0, summary: text, issues: [], positives: [] }
  }
}
