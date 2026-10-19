/**
 * Структурированные security-события → stdout → Vercel Logs.
 * Для настоящих алертов подключите Log Drain (Axiom / Datadog / Better Stack) или Sentry
 * и заведите правила на `event` с префиксом `security.`.
 *
 * Edge-безопасен. НИКОГДА не передавайте сюда значения из тела запроса, пароли, токены, cookie —
 * только метаданные (путь, метод, IP, коды ошибок).
 */
export function securityLog(
  event: string,
  data: Record<string, unknown> = {},
  level: "warn" | "error" = "warn"
): void {
  const line = JSON.stringify({
    event: `security.${event}`,
    level,
    ts: new Date().toISOString(),
    ...data,
  });
  if (level === "error") console.error(line);
  else console.warn(line);
}
