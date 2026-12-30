<div align="center">

<img src=".readme/shopware-frontends-logo.png" />

</div>

<p align="center">
<a href="https://frontends-starter-template.vercel.app/" target="_blank">🚀 Demo</a> | <a href="https://frontends-extended-starter-template.vercel.app/" target="_blank">🚀 Extended Demo</a> | <a href="https://developer.shopware.com/frontends/" target="_blank">📚 Docu</a> | <a href="https://developer.shopware.com/frontends/introduction/try-it-out.html" target="_blank">☁️ Try it out</a> |
<a href="https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fshopware%2Ffrontends%2Ftree%2Fmain%2Ftemplates%2Fvue-starter-template" target="_blank"><img src="./.readme/vercel.svg" alt="Deploy on Vercel" width="20" height="16"/> Deploy on Vercel</a>
 | <a href="https://github.com/shopware/frontends/discussions">💬 Discuss</a> | <a href="https://discord.com/channels/1308047705309708348/1405501315160739951" target="_blank"><img src="./.readme/discord.svg" alt="Join our Discord Channel" width="20" height="16"/> Discord Channel</a>
</p>

<p align="center">
	Shopware Frontends is Shopware's Vue.js <strong>framework</strong> for building custom storefronts.
</p>

---

## Getting started (contribution)

Node.js (current LTS) and [pnpm](https://pnpm.io/installation#using-npm) are required to run the project.
pnpm 10 and newer switch to the version pinned in `packageManager` on their own. Node.js 26 no longer ships corepack.

```sh
# Install dependencies
pnpm i

# Build packages
pnpm run build --filter='./packages/*'

# Run project base
pnpm run dev --filter=vue-starter-template
```

### Run and develop docs

```sh
pnpm run docs:env
pnpm run docs:link
pnpm run docs:preview
```

`docs:env` clones [developer-portal](https://github.com/shopware/developer-portal) next to this repo over SSH, so it needs a [GitHub SSH key](https://docs.github.com/en/authentication/connecting-to-github-with-ssh). Without one, clone it yourself over HTTPS first and rerun the command:

```sh
git clone https://github.com/shopware/developer-portal.git ../developer-portal
pnpm i -C ../developer-portal
```

## Architecture

Shopware Frontends is a framework which is divided into separate modules of which some can be used independently.

![Shopware Frontends architecture: your storefront imports packages for Nuxt, Vue and any framework. The packages call Shopware 6 over the Store API. AI agents can optionally use the storefront through WebMCP tools and a UCP checkout handoff.](.readme/frontends-architecture.svg)

**API Client**

This package provides abstraction to Shopware's Store API and manages authentication state and request/response schemas.

**Composables**

An opinionated set of Vue.js composables like `useProduct` or `useCustomer` to use business logic and state in any Vue.js project.

**CMS Base**

An implementation of all default Shopware Sections, Blocks and Elements in Tailwind.css.

**Helpers**

A set of helper functions related to price formatting, translation handling, UI state, or URL handling.

**Project Templates**

We offer different project templates to get started with Shopware Frontends.

Our Vue Starter Template is a production-ready foundation for building custom Shopware storefronts, based on Tailwind.css and Nuxt 4.

![Shopware Frontends Techstack](.readme/shopware-frontends-techstack.png)

See the [templates](https://developer.shopware.com/frontends/introduction/templates.html) section for other project templates and how to use them.

## Key Features

Shopware Frontends combines the best of the worlds of frontend development, Shopware 6 and your business requirements.

### Shopware native

Shopware Frontends is built for Shopware 6.
No compromises or generic implementations — it works just you would expect it to.
Core concepts like content management, checkout, or payment are deeply integrated and fully functional

### Cloud first

Shopware Frontends is designed to work only with HTTP APIs available in Shopware Cloud.
No themes, plugins or server access required.
Even your developer IDE can be started in the cloud.

### Stable

Shopware Frontends doesn’t rely on Shopware’s volatile internal APIs (such as twig blocks, DAL or Events),
hence not being subject to breaking changes in those APIs, as opposed to Twig Storefront themes.
Especially for big frontend projects this drastically reduces the complexity of platform updates.

### Efficient

There is no lock-in on technologies or frontend tooling. Shopware Frontends comes prepared with a smart default of tooling.
Vue3, Vite, Nuxt 4 and unocss (Tailwind.css) — each by themselves coming with a rich ecosystem of tooling, extensions
and integrations can be replaced and extended to meet any projects needs. This tech-stack is the definition of superior Developer Experience and rapid prototyping.

### Flexible

No theming system means no inheritance magic, no compatibility issues, no update efforts, no restrictions
to what your site can look like. Build your site in a lego-block-manner by using prepared templates
or just get creative using all of Tailwind.css’ features.

### Fast

Shopware Frontends is fast during development, deployment and production. It applies server-side-rendering
wherever possible — code splitting, below-the-fold-rendering, and lazy-loading are built into the frontend.
Common metrics like page speed and lighthouse scores are constantly monitored.

### Agent ready

**For coding agents.** The repo carries [`AGENTS.md`](AGENTS.md) files, at the root and in some packages and templates. The [docs](https://developer.shopware.com/frontends/) are also served as Markdown: use `.md` instead of `.html` in a page URL, or start from [llms.txt](https://developer.shopware.com/llms.txt).

**For shopping agents.** The Vue Starter Template can offer shop tools to AI agents in the browser through [WebMCP](templates/vue-starter-template/README.md#agent-tools-webmcp), and take over a cart that an agent built over [UCP](templates/vue-starter-template/README.md#agent-checkout-handoff-ucp). Both are optional and off by default. The UCP handoff also needs a Shopware instance with UCP enabled. The shopper finishes the checkout in the shop. WebMCP is still a browser proposal, so treat it as experimental.
