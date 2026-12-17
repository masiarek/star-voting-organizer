#!/bin/zsh
# Double-click for a local-only rehearsal. Sign-in is simulated by the dev plugin.
set -e
cd -- "${0:A:h}"
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
if ! command -v node >/dev/null || ! command -v npm >/dev/null; then
  echo "Install a current Node.js LTS with npm first. See docs/mac.md."
  exit 1
fi
if [[ ! -x node_modules/.bin/vinext ]]; then npm run install:ci; fi
npm run build
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local \
  --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_organizers.sql
echo "Open http://127.0.0.1:5173/ in Safari. Press Control-C here to stop."
exec npm run dev
