export function normalizeName(value: string): string {
  return value.trim().replace(/\s+/g, " ").toLowerCase();
}

function levenshteinDistance(a: string, b: string): number {
  if (Math.abs(a.length - b.length) > 2) return 3;
  const rows = a.length + 1;
  const cols = b.length + 1;
  const dp: number[][] = Array.from({ length: rows }, () => Array(cols).fill(0));

  for (let i = 0; i < rows; i += 1) dp[i][0] = i;
  for (let j = 0; j < cols; j += 1) dp[0][j] = j;

  for (let i = 1; i < rows; i += 1) {
    for (let j = 1; j < cols; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
    }
  }
  return dp[a.length][b.length];
}

export function isSimilarName(inputNorm: string, targetNorm: string): boolean {
  if (inputNorm.length < 2 || inputNorm === targetNorm) return false;
  if (targetNorm.includes(inputNorm) || inputNorm.includes(targetNorm)) return true;

  if (inputNorm.length >= 4 && levenshteinDistance(inputNorm, targetNorm) <= 2) {
    return true;
  }

  const inputWords = inputNorm.split(" ").filter((w) => w.length >= 3);
  const targetWords = targetNorm.split(" ").filter((w) => w.length >= 3);
  return inputWords.some((word) => targetWords.includes(word));
}
