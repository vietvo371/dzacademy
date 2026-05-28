# Plan: Online IDE

## Mục tiêu
Editor code trong trình duyệt, chạy code, xem kết quả, hỏi AI Mentor.

## Files cần tạo

```
apps/web/
├── app/(platform)/ide/
│   └── page.tsx                    — Standalone IDE (tự do code)
├── app/(platform)/learn/
│   └── [slug]/[lessonId]/
│       └── _components/
│           └── CodeLesson.tsx      — IDE tích hợp trong bài học
├── components/ide/
│   ├── CodeEditor.tsx              — Monaco Editor wrapper
│   ├── Terminal.tsx                — Output panel (stdout/stderr)
│   ├── IDELayout.tsx               — Split pane: editor | terminal
│   ├── LanguageSelector.tsx        — JS / Python / Go dropdown
│   ├── RunButton.tsx               — Submit + loading state
│   ├── TestResults.tsx             — Pass/Fail test cases
│   └── AIMentorPanel.tsx           — Chat với AI Mentor
```

## Layout IDE
```
┌──────────────────────────────────────────────────────┐
│  [JavaScript ▼]  [Run ▶]  [AI Mentor 🤖]  [Reset]   │
├───────────────────────────┬──────────────────────────┤
│                           │                          │
│   Monaco Editor           │   Output / Terminal      │
│   (60%)                   │   (40%)                  │
│                           │  > Hello World           │
│                           │  ✓ Test 1: PASSED        │
│                           │  ✗ Test 2: FAILED        │
├───────────────────────────┴──────────────────────────┤
│  AI Mentor Panel (collapsible)                       │
│  [Câu hỏi của tôi...]              [Hỏi →]          │
│  💬 "Code của bạn đúng hướng rồi, nhưng..."         │
└──────────────────────────────────────────────────────┘
```

## CodeEditor.tsx (Monaco)
```ts
// Options quan trọng
{
  theme: "vs-dark",          // custom DZ dark theme
  fontSize: 14,
  fontFamily: "JetBrains Mono",
  minimap: { enabled: false },
  lineNumbers: "on",
  wordWrap: "on",
}
```

## AIMentorPanel.tsx
- Streaming response từ POST /api/ai/mentor
- Hiển thị cursor loading khi stream
- Context: lessonId + userCode + question
- Limit: 20 lần/phút (rate limit server-side)

## Run flow
1. User click Run
2. POST /api/submissions { lessonId, code, language }
3. Loading spinner trong Terminal
4. Nhận kết quả: status, stdout, stderr, runtime
5. Hiển thị test cases pass/fail
6. Nếu PASSED: confetti + XP toast
