pnpm changeset add --patch "<every published package>" -m "canary"
pnpm run version --snapshot canary
pnpm changeset publish --no-git-tag --tag canary
