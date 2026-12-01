cd apps/e2e-tests
BASE_E2E_URL=https://frontends-starter-template.vercel.app/ \
  pnpm run test:e2e --grep-invert "@writes-" --project=chromium --workers=1
