import { defineBuildConfig } from "unbuild";

// mkdist needs vue-tsc to write declarations for the runtime's `.vue` files.
// Without it, the runtime is built without declarations and `prepack` emits
// them with TypeScript 7.1 and the Vue content mapper
// (playground/tsconfig.runtime-types.json).
export default defineBuildConfig({
  hooks: {
    "mkdist:entry:options"(_ctx, _entry, options) {
      options.declaration = false;
    },
  },
});
