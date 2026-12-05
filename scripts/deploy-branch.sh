#!/bin/sh
# Commit the contents of dist/ to the "deploy" branch (dist files at the branch root),
# without touching the working tree or the current branch. Run after `npm run build`.
set -eu
cd "$(dirname "$0")/.."
[ -f dist/index.html ] || { echo "dist/ is missing: run npm run build first" >&2; exit 1; }

BRANCH=deploy
SRC=$(git rev-parse --short HEAD)
IDX=$(mktemp)
trap 'rm -f "$IDX"' EXIT
rm -f "$IDX"

GIT_INDEX_FILE="$IDX" git --work-tree=dist add -A -f .
TREE=$(GIT_INDEX_FILE="$IDX" git write-tree)
PARENT=$(git rev-parse -q --verify "refs/heads/$BRANCH" || true)
# The "Sync plans" GitHub Action also pushes to deploy: build on top of the newest one.
git fetch -q origin "$BRANCH" 2>/dev/null || true
REMOTE=$(git rev-parse -q --verify "refs/remotes/origin/$BRANCH" || true)
if [ -n "$REMOTE" ] && { [ -z "$PARENT" ] || ! git merge-base --is-ancestor "$REMOTE" "$PARENT"; }; then
  PARENT=$REMOTE
fi

if [ -n "$PARENT" ] && [ "$(git rev-parse "$PARENT^{tree}")" = "$TREE" ]; then
  echo "deploy branch already matches dist/ (no changes)"
  exit 0
fi

COMMIT=$(git commit-tree "$TREE" ${PARENT:+-p "$PARENT"} -m "Deploy build of $SRC")
git update-ref "refs/heads/$BRANCH" "$COMMIT"
echo "deploy -> $(git rev-parse --short "$COMMIT") (build of main@$SRC)"
