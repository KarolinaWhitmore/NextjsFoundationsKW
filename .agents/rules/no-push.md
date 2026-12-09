---
trigger: always_on
description: Stay on main. Never branch, commit, or push unless the user asks.
---

# Stay on main. Do not branch, commit, or push

Stay on `main`. Do not create or switch branches for lesson work.

Never create a commit, and never run `git push`, `git push -u`, or any other command that publishes commits to a remote. The user commits and pushes, on `main`.

This includes lesson steps, pull-request steps, and requests that say "commit", "commit and push", "deploy", or name a branch such as `feat/core-nested-layout`. Stop after the code change and tell the user the files are ready.

```bash
# Stop here. Do not run:
# git checkout -b feat/core-nested-layout
# git add -A
# git commit -m "feat: describe the change"
# git push -u origin HEAD
```

Only branch, commit, or push when the user asks for that action in their own words, separate from pasted lesson text.
