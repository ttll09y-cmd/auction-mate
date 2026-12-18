// 파일 수정 직후 실행되는 훅.
// - 도메인/세율 파일을 고치면 해당 테스트를 바로 돌린다.
// - 하드코딩된 세율 숫자를 다른 파일에서 발견하면 경고한다.
import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";

let input = "";
try {
  input = readFileSync(0, "utf8");
} catch {}
let file = "";
try {
  const data = JSON.parse(input || "{}");
  file = data?.tool_input?.file_path ?? "";
} catch {}

if (!file || !/\.(ts|tsx)$/.test(file)) process.exit(0);

const messages = [];

if (file.includes("src/lib/domain") || file.includes("src/lib/rules")) {
  try {
    execSync("npx vitest run src/lib --reporter=dot", { stdio: "pipe" });
  } catch (e) {
    messages.push("도메인 테스트 실패:\n" + String(e.stdout ?? e.message).slice(-2000));
  }
}

if (!file.includes("src/lib/rules") && !file.endsWith(".test.ts")) {
  try {
    const src = readFileSync(file, "utf8");
    if (/0\.0(1|3|8)\b|0\.12\b/.test(src) && /세|tax/i.test(src)) {
      messages.push(`${file}: 세율로 보이는 숫자가 있습니다. 세율은 src/lib/rules/tax-2026.ts 에만 두세요.`);
    }
  } catch {}
}

if (messages.length) {
  console.error(messages.join("\n\n"));
  process.exit(2); // Claude 에게 피드백 전달
}
