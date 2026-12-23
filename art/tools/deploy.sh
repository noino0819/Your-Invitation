#!/bin/sh
# deploy — put ONE commit on the live site, not the working folder (another session may be half way through a file in it).
#   sh art/tools/deploy.sh [commit]        default: HEAD
# The commit is unpacked into an empty folder; the three things git does not hold are copied in beside it (private.js, assets/photos/,
# .vercel/), and that folder is what Vercel gets. Afterwards the live app.js is compared with the commit's, and two paths that must
# not be public are asked for.
set -eu
cd "$(git rev-parse --show-toplevel)"
REV=$(git rev-parse "${1:-HEAD}")
# The address is the commit's own (invitation.config.js "site"). This folder is linked to ONE Vercel project, so a commit whose
# invitation lives somewhere else (the example on main) is refused: it would replace the real invitation.
SITE=$(git show "$REV:invitation.config.js" | sed -n 's/.*"site": *"\([^"]*\)".*/\1/p')
NAME=$(sed -n 's/.*"projectName": *"\([^"]*\)".*/\1/p' .vercel/project.json)
case "$SITE" in "https://$NAME"*) ;; *) echo "refused: this commit's site is '$SITE', this folder deploys to '$NAME'"; exit 1 ;; esac
TMP=$(mktemp -d); trap 'rm -rf "$TMP"' EXIT
git archive "$REV" | tar -x -C "$TMP"
cp private.js "$TMP/"; cp -R assets/photos "$TMP/assets/"; cp -R .vercel "$TMP/"
vercel deploy --prod --yes --cwd "$TMP" 2>&1 | tail -3
sleep 3
live=$(curl -fsS "$SITE/app.js" | shasum -a 256 | cut -c1-16); mine=$(git show "$REV:app.js" | shasum -a 256 | cut -c1-16)
echo "app.js  live $live  commit $mine  $([ "$live" = "$mine" ] && echo SAME || echo DIFFERENT)"
for p in /reference/compare.html /.env.local /art/REFERENCES.md; do echo "$p -> $(curl -s -o /dev/null -w '%{http_code}' "$SITE$p")"; done
[ "$live" = "$mine" ]
