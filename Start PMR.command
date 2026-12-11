#!/bin/zsh
cd -- "${0:A:h}"
if command -v node >/dev/null 2>&1; then
  exec node server.ts
elif [[ -x "$HOME"/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node ]]; then
  exec "$HOME"/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node server.ts
else
  print 'Для запуска необходим Node.js 24 или новее.'
  read '?Нажмите Enter для закрытия'
fi
