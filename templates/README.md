# Template, layer or package?

How we decide the shape of new work. Most new work does not need a new template. Answer the questions below before anyone proposes a new template, layer, package or example.

They cover what we ship in this repo. Shop projects and partners can build on the starter however they like. The answers come from our earlier decisions: B2B ([#2657](https://github.com/shopware/frontends/issues/2657#issuecomment-5928341830)), prerendering ([#2655](https://github.com/shopware/frontends/issues/2655#issuecomment-5730660176)), the layer experiments ([#1714](https://github.com/shopware/frontends/issues/1714), [#1797](https://github.com/shopware/frontends/issues/1797#issuecomment-2804702807)) and the templates epic ([#2634](https://github.com/shopware/frontends/issues/2634)).

## The questions

Answer them for each part of the work. The first yes picks its shape. A part is one piece you could ship alone, like a composable or a page.

Bug fixes, docs, chores and refactors skip the questions. They go where the code lives.

| #   | Question                                  | If yes                                 | If no         |
| --- | ----------------------------------------- | -------------------------------------- | ------------- |
| 1   | Store API logic, no UI, used by two apps? | Package, if the route has shipped      | Next question |
| 2   | Non-Nuxt, or backend not ready?           | Spike, then answer again               | Next question |
| 3   | Same app as the starter, only config?     | Starter change, as a documented mode   | Next question |
| 4   | New kind of shop, or separate app?        | New template, after team sign-off      | Next question |
| 5   | Shared add-on, not a shop feature?        | Published layer, an existing one first | Next question |
| 6   | Every shop wants it by default?           | Starter change                         | Example       |

"The starter" is `templates/vue-starter-template`.

`templates/manifest.json` lists what we ship today. Read `supportLevel` and `notes` there. Only the starter is a model for new work. `vue-starter-template-extended` (Lumora) is `supported` too, but it shows shop projects how to extend the starter as a Nuxt layer. It is not a shape these questions produce. `vue-b2b-template` extends the starter the same way, see [Example: B2B](#example-b2b).

If templates move to their own repository (see "Must a template live in this monorepo?" in [#2634](https://github.com/shopware/frontends/issues/2634)), the starter, Lumora and `vue-b2b-template` move together.

### 1. Store API logic, no UI, used by two apps?

Shared Store API logic goes into `@shopware/composables`, `@shopware/api-client` or `@shopware/helpers`.

"Two apps" means two templates or examples in this repo today, or one named in an issue. Logic with one consumer stays next to its UI.

The route must already be in a released Shopware version, because a package is published with semver. For an unshipped route, go to question 2.

Routes that only an extension adds, like SwagCommercial, answer no. That logic stays with the example or template that uses it. Vendor logic, like one analytics tool, answers no too.

### 2. Non-Nuxt, or backend not ready?

Two different cases land here.

**Non-Nuxt:** the app cannot use our Nuxt layers, so `@shopware/cms-base-layer` cannot be reused there ([#2656](https://github.com/shopware/frontends/issues/2656)). For React and Next, [#2723](https://github.com/shopware/frontends/issues/2723) decides if a template is viable at all.

**Backend not ready:** Shopware lacks the feature, or the demo backend cannot run it. Data you can seed yourself is not a blocker, see New template step 8. It matters here because every template runs against the public demo backend with no configuration. An example may need its own backend, like an installed payment plugin, and its README lists that.

After the spike, answer the questions again and skip question 2. A non-Nuxt app never settles it. It stays in `templates/` with `supportLevel: example`, like `astro` or `vue-vite-blank`, or lives outside this repo until [#2723](https://github.com/shopware/frontends/issues/2723) says otherwise.

### 3. Same app as the starter, only config?

Answer yes if only config values or the build mode change. That makes it a documented mode of the starter, not a new directory. Prerendering is planned this way: `nuxt generate` plus a config block ([#2737](https://github.com/shopware/frontends/pull/2737)).

One brand's theme tokens count as config. A token preset that other apps swap is reusable code, so answer no.

### 4. New kind of shop, or separate app?

Answer yes if a shop built on the starter would never turn it on. That happens when it changes who can log in, which prices they see, or the checkout steps for every order. A new payment method is not one of these.

A separate app with its own pages is also yes, like a sales agent app ([Discussion #522](https://github.com/shopware/frontends/discussions/522)).

The B2B decision rests on this test: nobody extends a B2C shop with B2B. A new template goes against the goal of one supported starter, so the New template steps open with a decision note and sign-off.

### 5. Shared add-on, not a shop feature?

A published layer fits one opt-in add-on that apps add, replace or leave out. We ship two today: `@shopware/cms-base-layer` and `@shopware/unocss-design-tokens-layer` ([#2406](https://github.com/shopware/frontends/pull/2406)). `@shopware/composables/nuxt-layer` only wires up auto-imports. A new add-on must pass the same reuse bar as question 1.

Generic CMS elements that many shops can place go into `@shopware/cms-base-layer`. Elements for one campaign become an example. A feature tied to one vendor or extension answers no, even when many shops use it.

A shop feature like wishlist, account pages or B2B is never a layer. We tried layers split by domain and dropped them ([#1714](https://github.com/shopware/frontends/issues/1714), [#1797](https://github.com/shopware/frontends/issues/1797#issuecomment-2804702807)). They needed each other's composables, which leads to circular dependencies and shadowed config.

Answer no if the add-on must replace a starter page, route rule or composable. Layer precedence differs per file type and fails silently:

- The app wins on pages with the same path, and on plain config values.
- Arrays like `modules` and `css` are merged ([Nuxt layers](https://nuxt.com/docs/4.x/guide/going-further/layers)).
- `routeRules` merge per pattern. On a pattern the app also sets, the app wins property by property, so a layer cannot relax that rule. A layer's more specific pattern does win for its own paths.
- Layer order decides components and auto-imported composables.

Adding any layer to the starter has a side effect. The starter pins its component dirs at `priority: 2` (`templates/vue-starter-template/nuxt.config.ts`). Nuxt gives each layer's dirs `layerCount - index`, so `@shopware/cms-base-layer` sits at 2 today and ties with the app, which wins the tie. An `extends` entry placed after it, like one appended at the end, lifts it to 3. It then replaces the app's CMS overrides with no warning. A local `layers/*` folder can outrank the app the same way.

### 6. Every shop wants it by default?

Answer yes if every starter shop should get it on day one. Then it is a starter change, like a better order history page.

Answer no if it is tied to one vendor, one extension or a few shops, like a payment provider. Then it becomes an example in `examples/`, like `adyen-dropin-component`. This keeps the starter free of features only some shops want ([Discussion #38](https://github.com/shopware/frontends/discussions/38)).

## What each shape costs

A template is cheap to change but costly to keep in sync with the starter. A layer is easy to update but hard to override safely.

|                       | Starter change                    | Package                                | Published layer                                           | Example                                | New template                           |
| --------------------- | --------------------------------- | -------------------------------------- | --------------------------------------------------------- | -------------------------------------- | -------------------------------------- |
| Owner                 | Frontends team                    | Frontends team                         | Frontends team                                            | Frontends team                         | A named owner and a backup             |
| How users start       | `npx tiged` the starter           | Comes with the starter                 | `pnpm add`, plus an `extends` entry                       | Copy the code from `examples/`         | Its own scaffold command               |
| How users get updates | By hand                           | `pnpm update` (templates pin `canary`) | `pnpm update` (templates pin `canary`)                    | By hand                                | By hand                                |
| Published             | No                                | Yes, semver and changesets             | Yes, semver and changesets                                | No                                     | No                                     |
| Overriding            | The user owns every file          | An app composable shadows it           | Differs per file type, see question 5                     | The user owns every file               | The user owns every file               |
| For AI agents         | Easy: one plain app               | Medium: code sits in `node_modules`    | Hard: precedence differs per file type and fails silently | Easy: one small app                    | Easy: plain app, named feature folders |
| Main risk             | Grows with features few shops use | A breaking export needs a major        | Silent precedence bugs, like lost CMS overrides           | Users merge it into their shop by hand | Drift from the starter, bus factor     |

## Example: B2B

B2B is its own template, `vue-b2b-template`. It extends the starter as a Nuxt layer, like Lumora. This differs from the [spike decision](https://github.com/shopware/frontends/issues/2657#issuecomment-5928341830), which planned a self-contained app. Status and bug-fix routing live in [#2657](https://github.com/shopware/frontends/issues/2657).

Question 2 was open, because nobody had checked whether the demo backend runs the commercial B2B suite, and [#2657](https://github.com/shopware/frontends/issues/2657) asked whether B2B is a template or a Nuxt layer. So it started as a spike, which settled question 2 as no: the suite is there. The second pass answered yes to question 4. Login is required, and every page shows company prices, so the starter's shared page cache must be off everywhere.

The B2B layer built in the spike showed why B2B does not fit as a layer that the starter extends:

- A layer cannot make `cacheableReads: false` the default. The starter sets `true` in `runtimeConfig.public.shopware`, and the app wins. `NUXT_PUBLIC_SHOPWARE_CACHEABLE_READS=false` switches it off at runtime, but every deployment has to remember it, and forgetting it leaks guest prices. A template ships `false` itself.
- A layer cannot relax the starter's `/**` ISR rule, by the precedence in question 5, and B2B needs the cache off on every path, so users silently see guest prices.
- The starter's `/account` and `/checkout` pages win over the layer's pages, with no warning.

`vue-b2b-template` turns this around: it is the app and the starter is the layer, so its config values, route rules and pages win. What that costs:

- It has no scaffold command. It extends `../vue-starter-template` by relative path, so it only runs inside this repo.
- It inherits the starter's route rules. It sets `cacheableReads: false` and turns off the `/**` ISR rule itself, but a more specific cached route added to the starter applies here too.
- Starter changes reach it at once, including the ones that break B2B.

Its bug fixes are separate parts and go upstream first. Overriding `useUser` in a template reaches every consumer, including `@shopware/cms-base-layer`.

## Procedure

Before any code, post the answers as a comment on the feature issue:

- **Parts:** one line per part, and the issues for any bug fixes.
- **Answers:** yes or no for each question up to the first yes, with one line why.
- **Result:** one shape per part.
- **Owner:** who builds and maintains it, and a backup.

Then follow the steps for the shape.

### Package

1. Change `packages/composables`, `api-client`, `helpers` or `nuxt-module`. Never hand-edit `packages/api-client/api-types/*.d.ts`.
2. Add a Vitest test next to the source as `*.test.ts`.
3. Run `pnpm changeset`. Deprecate first and remove in the next major.
4. Scaffolded projects get the change from the next canary, which `release.yml` publishes on a main push with a pending changeset.

### Starter change

1. Edit `templates/vue-starter-template`. CMS overrides go under `app/components/cms/`, the dir registered `global: true`.
2. A config mode gets a docs page, not a new directory.
3. If a build or dev script changes, update `manifest.json` in the same PR and run `pnpm run check:templates`.
4. No npm publish. The starter ships from the repo.

### Published layer

1. If `cms-base-layer` or `unocss-design-tokens-layer` already owns the concern, add it there with a minor changeset. Stop here.
2. A new layer is a new public npm package. Post the answers and get team sign-off on the issue before you create `packages/<name>`.
3. Copy the shape of `packages/cms-base-layer`: no build step, sources shipped as-is, one concern only.
4. Put CMS elements in a `global: true` dir. Elsewhere, a new element or an override can render nothing in production.
5. Document the `extends` order users need. See the side effect in question 5.
6. Use an include-based tsconfig with `types/` shims, like `packages/cms-base-layer/tsconfig.json`.
7. Add tests, check rendering inside the starter, and ship a changeset, a README and an `AGENTS.md`.

### Example

1. Build it in `examples/<name>` as its own small app, with a docs page. [examples/README.md](../examples/README.md) holds the rest of the rules.
2. Name the package `example-<name>`. The `ignore` list in `.changeset/config.json` covers that prefix, so it needs no changeset.
3. `examples.yml` builds it in CI.
4. If it must sit inside a starter page, propose a slot or hook as a separate starter change.

### Spike

1. Build a proof in a branch, with no template directory and no support promise.
2. End it with a decision note on the spike issue, then answer the questions again.
3. If the answer is a template, the note also picks the `supportLevel`. The `framework` enum in `manifest.schema.json` lists the frameworks we allow, so a new one needs a schema change first.

### New template

1. Post a decision note on the issue: the answers, why the starter cannot hold it, and an owner and a backup.
2. Get sign-off in [#2634](https://github.com/shopware/frontends/issues/2634) before any code.
3. Build `templates/<id>` as a plain Nuxt app. Put feature code in `app/**/<feature>` folders, with no `layers/` folder and no hidden overrides. `vue-b2b-template` is the exception, see [Example: B2B](#example-b2b).
4. Fix shared bugs upstream first, and install `@shopware/*` from `canary`.
5. Add the entry to `manifest.json` and run `pnpm run check:templates`.
6. Make caching correct by default: `ssr: false` for personalized routes, and no personalized data in ISR HTML.
7. Add an `AGENTS.md` and a CI build. A drift check against the starter (shared `nuxt.config.ts` keys and `@shopware/*` versions) is still to be built, see [#2868](https://github.com/shopware/frontends/issues/2868). Until then, review compares them by hand.
8. Add a seed script if the demo backend lacks data, and keep it optional, see question 2. The README says what the missing data costs. For B2B that is signing in.
9. Add a docs page under `apps/docs/src/introduction/templates/` and a section with a `<PageRef>` in `apps/docs/src/introduction/templates.md`.

A template may also live in its own repository at the same bar (see "Must a template live in this monorepo?" in [#2634](https://github.com/shopware/frontends/issues/2634)). The registry cannot describe one yet: `manifest.schema.json` has no `repository` field and rejects extra ones, and `check:templates` wants a local `templates/<id>/`. So that needs a schema and checker change first. In-repo stays the default, so package changes are tested against the template in the same PR.
