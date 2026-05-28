import { $ } from "bun"

const SUPPORTED_LANGUAGES = ["javascript", "python", "go"] as const
type Language = (typeof SUPPORTED_LANGUAGES)[number]

const DOCKER_IMAGES: Record<Language, string> = {
  javascript: "dz-sandbox-js:latest",
  python: "dz-sandbox-python:latest",
  go: "dz-sandbox-go:latest",
}

const TIME_LIMIT_SEC = 10
const MEMORY_LIMIT_MB = 128

export interface RunResult {
  stdout: string
  stderr: string
  exitCode: number
  runtime: number // ms
  timedOut: boolean
}

export async function runCode(code: string, language: Language): Promise<RunResult> {
  if (!SUPPORTED_LANGUAGES.includes(language)) {
    return { stdout: "", stderr: `Unsupported language: ${language}`, exitCode: 1, runtime: 0, timedOut: false }
  }

  const image = DOCKER_IMAGES[language]
  const start = Date.now()

  try {
    const result = await $`docker run --rm \
      --network none \
      --memory ${MEMORY_LIMIT_MB}m \
      --memory-swap ${MEMORY_LIMIT_MB}m \
      --cpus 0.5 \
      --pids-limit 64 \
      --read-only \
      --tmpfs /tmp:rw,size=32m \
      --ulimit nofile=64:64 \
      -e CODE=${Buffer.from(code).toString("base64")} \
      --timeout ${TIME_LIMIT_SEC}s \
      ${image}`.quiet()

    return {
      stdout: result.stdout.toString(),
      stderr: result.stderr.toString(),
      exitCode: result.exitCode,
      runtime: Date.now() - start,
      timedOut: false,
    }
  } catch (err: unknown) {
    const runtime = Date.now() - start
    const timedOut = runtime >= TIME_LIMIT_SEC * 1000
    const e = err as { stdout?: Buffer; stderr?: Buffer; exitCode?: number }
    return {
      stdout: e.stdout?.toString() ?? "",
      stderr: timedOut ? "Time limit exceeded" : (e.stderr?.toString() ?? String(err)),
      exitCode: e.exitCode ?? 1,
      runtime,
      timedOut,
    }
  }
}
