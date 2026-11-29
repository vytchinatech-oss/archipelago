#!/usr/bin/env node
// Хук Claude Code (PreToolUse, Bash) — урок У20: в коммит не должно попадать чужое.
// Запрещает «git add .», «git add -A/--all/-u», «git commit -a/--all/-am» (и с --amend).
// Добавлять файлы — по именам: git add docs/STATUS.md src/sim/economy.js
// Код выхода 2 — Claude Code не выполняет команду и показывает причину Claude.
import { readFileSync } from 'node:fs';

export function badGit(cmd) {
  // Текст в кавычках (сообщение коммита) не проверяем: «убрал -a из навыка» — не ключ.
  const plain = String(cmd).replace(/"(?:[^"\\]|\\.)*"|'[^']*'/g, '""');
  for (const p of plain.split(/&&|\|\||;|\n/).map((s) => s.trim())) {
    if (/^git\s+(-C\s+\S+\s+)?add\s+(.*\s)?(\.|-A|--all|-u|--update|:\/)(\s|$)/.test(p)) return 'git add . / -A / -u';
    if (/^git\s+(-C\s+\S+\s+)?commit\s/.test(p) && /\s(--all|-[a-zA-Z]*a[a-zA-Z]*)(?=\s|$)/.test(p.replace(/--amend/g, ''))) return 'git commit -a';
  }
  return null;
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  let input = {};
  try { input = JSON.parse(readFileSync(0, 'utf8') || '{}'); } catch { process.exit(0); }
  const bad = badGit(input?.tool_input?.command ?? '');
  if (bad) {
    process.stderr.write(`Запрещено (${bad}), урок У20: в коммит попадёт чужое, например пересобранный dist. Добавляй файлы по именам: git add <файл> … или git commit <файл> -m "…".\n`);
    process.exit(2);
  }
}
