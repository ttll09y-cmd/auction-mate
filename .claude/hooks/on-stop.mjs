// 작업을 마칠 때 타입체크를 돌려 깨진 상태로 끝나지 않게 한다.
import { execSync } from "node:child_process";
try {
  execSync("npx next typegen && npx tsc --noEmit -p .", { stdio: "pipe" });
} catch (e) {
  console.error("타입 오류가 남아 있습니다:\n" + String(e.stdout ?? e.message).slice(-2000));
  process.exit(2);
}
