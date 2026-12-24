# Vue 3 + TypeScript + Vite

This template should help get you started developing with Vue 3 and TypeScript in Vite. The template uses Vue 3 `<script setup>` SFCs, check out the [script setup docs](https://v3.vuejs.org/api/sfc-script-setup.html#sfc-script-setup) to learn more.

## Recommended IDE Setup

- [VS Code](https://code.visualstudio.com/) + [Vue - Official](https://marketplace.visualstudio.com/items?itemName=Vue.volar) + [TypeScript (Native Preview)](https://marketplace.visualstudio.com/items?itemName=TypeScriptTeam.native-preview) with `"typescript.experimental.useTsgo": true` and `"js/ts.contentMappers.enabled": true`.

## Type Support For `.vue` Imports in TS

TypeScript cannot read `.vue` files on its own. TypeScript 7.1 reads them through the [`@vue/content-mapper`](https://www.npmjs.com/package/@vue/content-mapper) declared in `tsconfig.json` (`contentMappers`), so `pnpm typecheck` runs plain `tsc --runExternalCode`.
