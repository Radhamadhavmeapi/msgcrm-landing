#!/bin/sh
# Used by the GitHub Actions: build the newest main and push the "deploy" branch (Hostinger publishes it).
# Starts over if main or deploy moved meanwhile, so two workflows running together can't undo each other.
set -eu
cd "$(dirname "$0")/.."
git config user.name "msgcrm-site-bot"
git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
for attempt in 1 2 3 4; do
  git pull -q --ff-only origin main
  npm ci --no-audit --no-fund
  npm run deploy:branch
  git fetch -q origin main
  if [ "$(git rev-parse HEAD)" = "$(git rev-parse FETCH_HEAD)" ] && git push origin deploy; then exit 0; fi
  echo "main or deploy changed during the build (attempt $attempt), starting again"
  git update-ref -d refs/heads/deploy
done
echo "::error::Could not deploy after 4 attempts"; exit 1
