# shopware/frontends - api-gen

Welcome to `@shopware/api-gen` CLI.
Generate TypeScript schemas from Shopware OpenAPI specification.

After generating schemas, you can use them in fully typed [API Client](https://www.npmjs.com/package/@shopware/api-client).

## Usage

<!-- automd:pm-install name="@shopware/api-gen" dev -->

```sh
# ✨ Auto-detect
npx nypm install -D @shopware/api-gen

# npm
npm install -D @shopware/api-gen

# yarn
yarn add -D @shopware/api-gen

# pnpm
pnpm add -D @shopware/api-gen

# bun
bun install -D @shopware/api-gen

# deno
deno install --dev npm:@shopware/api-gen
```

<!-- /automd -->

## Features

Generator will create a new directory `api-types` with TypeScript schemas inside. Depending on the `apiType` parameter it will create `storeApiTypes.d.ts` or `adminApiTypes.d.ts` file.

### Open string enums

For a string field with known values that also accepts others (for example a type name plugins can extend), combine the known values with a plain string branch in `anyOf`. Do not use `oneOf`: a known value matches two branches, so `oneOf` rejects it.

```json
"typeName": {
  "anyOf": [
    { "type": "string", "enum": ["invoice", "delivery_note", "credit_note", "storno"] },
    { "type": "string" }
  ]
}
```

The generator turns it into `"invoice" | "delivery_note" | "credit_note" | "storno" | (string & {})`, which accepts any string and still autocompletes the known ones. A plain `"invoice" | string` would collapse to `string`. `const` branches work instead of `enum` when each value needs its own `description`, and a `null` branch or `"type": ["string", "null"]` adds `| null`. This applies to component schemas and object properties. A parameter, inline body or array `items` keeps plain `string`, so put the shape in `components.schemas` and `$ref` it there.

### Overriding

If your instance contains inacurate or outdated OpenAPI specification, you can override it by creating a new file inside `api-types` directory::

- `storeApiTypes.overrides.ts` for store API
- `adminApiTypes.overrides.ts` for admin API

Example of overrides file:

<!-- automd:file src="packages/api-gen/tests/snapshots-override/simpleOverride.example.ts" code -->

```ts [simpleOverride.example.ts]
import type { components as mainComponents } from "./storeApiTypes";

export type components = mainComponents & {
  schemas: Schemas;
};

export type Schemas = {
  CustomerAddress: {
    qwe: string;
  };
};

export type operations = {
  "myNewEndpointWithDifferentBodys post /aaaaa/bbbbb":
    | {
        contentType?: "application/json";
        accept?: "application/json";
        body: components["schemas"]["CustomerAddress"];
        response: components["schemas"]["Country"];
        responseCode: 201;
      }
    | {
        contentType: "application/xml";
        accept?: "application/json";
        body: {
          someting: boolean;
        };
        response: {
          thisIs200Response: string;
        };
        responseCode: 200;
      };
  "updateCustomerAddress patch /account/address/{addressId}": {
    contentType?: "application/json";
    accept?: "application/json";
    /**
     * We're testing overrides, assuming update address can only update the city
     */
    body: {
      city: string;
    };
    response: components["schemas"]["CustomerAddress"];
    responseCode: 200;
  };
};
```

<!-- /automd -->

> [!IMPORTANT]  
> Overriding components or operations in the TS files requires you to have a full object definitions!

Override-only projects (extra plugin endpoints, no local OpenAPI JSON) should
import components from `@shopware/api-client/store-api-types` and merge the
overlay in `shopware.d.ts` with `WithApiOverrides` from `@shopware/api-client`.
That keeps StackBlitz working without committing a generated `storeApiTypes.d.ts`.
See the [api-client TypeScript overrides](https://www.npmjs.com/package/@shopware/api-client) docs.
When you do run `generate`, it still applies the same overlay onto whatever base
schema it resolved (local JSON, or the types shipped with the api-client).

### Partial overrides

There is a possiblity to add patches (partial overrides) to the schema. Partial overrides are applied directly to the JSON schema, so the syntax needs to be correct. It can then be used by the backend CI tool to validate and apply these patches directly to the schema to fix inconsistencies.

By default CLI is fetching the patches from the api-client repository, but you can provide your own patches file by adding a path to the `api-gen.config.json` file.

### API-specific configuration (Recommended)

You can configure patches and rules separately for Store API and Admin API:

```json
{
  "$schema": "./node_modules/@shopware/api-gen/api-gen.schema.json",
  "store-api": {
    "patches": [
      "storeApiSchema.overrides.json",
      "./api-types/myStoreApiPatches.json"
    ],
    "rules": ["COMPONENTS_API_ALIAS"]
  },
  "admin-api": {
    "patches": ["adminApiSchema.overrides.json"],
    "rules": ["COMPONENTS_API_ALIAS"]
  }
}
```

This allows you to maintain different configurations for each API type.

### Legacy configuration (Deprecated)

The root-level `patches` and `rules` properties are deprecated but still supported for backwards compatibility:

```json
{
  "$schema": "./node_modules/@shopware/api-gen/api-gen.schema.json",
  "patches": ["storeApiTypes.overrides.json"]
}
```

> [!WARNING]
> Root-level `patches` and `rules` are deprecated. Please migrate to the API-specific configuration (`store-api` or `admin-api`).

You could also use multiple patches and add your own overrides on top:

```json
{
  "$schema": "./node_modules/@shopware/api-gen/api-gen.schema.json",
  "store-api": {
    "patches": [
      "./node_modules/@shopware/api-client/api-types/storeApiSchema.overrides.json",
      "./api-types/myOwnPatches.overrides.json"
    ]
  }
}
```

and then inside the `./api-types/myOwnPatches.overrides.json` file you can add your patches:

```json
{
  "components": {
    "Cart": [
      {
        "required": ["price"]
      },
      {
        "required": ["errors"]
      }
    ]
  }
}
```

you apply this as 2 independent patches, or combine it as a single patch without array:

```json
{
  "components": {
    "Cart": {
      "required": ["price", "errors"]
    }
  }
}
```

Creating multiple patches is useful when you want to apply different changes to the same object, which can also be corrected on the backend side independently. This way specific patches are becoming outdated and you get the notification that you can remove them safely.

> [!NOTE]  
> Check our current default patches to see more examples: [source](https://raw.githubusercontent.com/shopware/frontends/main/packages/api-client/api-types/storeApiSchema.overrides.json).

## Commands

### add shortcut to your `package.json` scripts

```json
{
  "scripts": {
    "generate-types": "shopware-api-gen generate --apiType=store"
  }
}
```

then running `pnpm generate-types` will generate types in `api-types` directory.

### `generate`

Transform OpenAPI specification from JSON file to Typescript schemas. Use `loadSchema` command first.

options:

```bash
pnpx @shopware/api-gen generate --help

# generate schemas from store API
pnpx @shopware/api-gen generate --apiType=store

# generate schemas from admin API
pnpx @shopware/api-gen generate --apiType=admin
```

flags:

- `--debug` - display debug logs and additional information which can be helpful in case of issues
- `--logPatches` - display patched logs, useful when you want to fix schema in original file

### `loadSchema`

Load OpenAPI specification from Shopware instance and save it to JSON file.

options:

```bash
pnpx @shopware/api-gen loadSchema --help

# load schema from store API
pnpx @shopware/api-gen loadSchema --apiType=store

# load schema from admin API
pnpx @shopware/api-gen loadSchema --apiType=admin
```

flags:

- `--debug` - display debug logs and additional information which can be helpful in case of issues
- `--logPatches` - display patched logs, useful when you want to fix schema in original file

Remember to add `.env` file in order to authenticate with Shopware instance.

```bash
OPENAPI_JSON_URL="https://your-shop-instance.shopware.store"
## This one needed to fetch store API schema
OPENAPI_ACCESS_KEY="YOUR_STORE_API_ACCESS_KEY"

## Admin API authentication (choose one method):

## Option 1: Password grant (username/password)
SHOPWARE_ADMIN_USERNAME="my@username.com"
SHOPWARE_ADMIN_PASSWORD="my-password"

## Option 2: Client credentials grant (integration)
## Create an integration in Shopware Admin > Settings > System > Integrations
# SHOPWARE_ADMIN_CLIENT_ID="your-integration-client-id"
# SHOPWARE_ADMIN_CLIENT_SECRET="your-integration-secret"
```

> [!NOTE]
> When `SHOPWARE_ADMIN_CLIENT_SECRET` is set, the client credentials grant will be used automatically. Otherwise, the password grant with username/password is used.

### `validateJson`

This command allow to validate the output JSON file of your instance. You can configure which rules should be applied, we provide you with the schema configuration file, so you can easily modify it.

options:

```bash
pnpx @shopware/api-gen validateJson --help

# validate JSON file
pnpx @shopware/api-gen validateJson --apiType=store
```

this searches for `api-types/storeApiSchema.json` file and validates it. Use [loadSchema](#loadSchema) command first to fetch your JSON file.

Prepare your config file named **api-gen.config.json**:

```json
{
  "$schema": "./node_modules/@shopware/api-gen/api-gen.schema.json",
  "store-api": {
    "rules": ["COMPONENTS_API_ALIAS"],
    "patches": ["storeApiSchema.overrides.json"]
  },
  "admin-api": {
    "rules": ["COMPONENTS_API_ALIAS"],
    "patches": ["adminApiSchema.overrides.json"]
  }
}
```

> [!NOTE]
> The `rules` configuration is API-type specific. When running `validateJson --apiType=store`, only the rules defined in `store-api.rules` will be applied.

### `split` - Experimental

Split an OpenAPI schema into multiple files, organized by tags or paths. This is useful for breaking down a large schema into smaller, more manageable parts.

The main reason for this is that the complete JSON schema can be too large and complex for API clients like Postman or Insomnia to handle, sometimes
causing performance issues or import failures due to the file size or circular references. This command helps developers to extract only the parts of
the schema they need and then import it to the API client of their choice.

Example usage:

```bash
# Display all available tags
pnpx @shopware/api-gen split <path-to-schema-file> --list tags

# Display all available paths
pnpx @shopware/api-gen split <path-to-schema-file> --list paths

# Split schema by tags and show detailed linting errors
pnpx @shopware/api-gen split <path-to-schema-file> --splitBy=tags --outputDir <output-directory> --verbose-linting

# Split schema by a single tag
pnpx @shopware/api-gen split <path-to-schema-file> --splitBy=tags --outputDir <output-directory> --filterBy "media"

# Split schema by a single path
pnpx @shopware/api-gen split <path-to-schema-file> --splitBy=paths --outputDir <output-directory> --filterBy "/api/_action/media/{mediaId}/upload"
```

### Programmatic usage

Each command can also be used programmatically within your own scripts:

#### `generate`

```ts
import { generate } from "@shopware/api-gen";

await generate({
  cwd: process.cwd(),
  filename: "storeApiSchema.json",
  apiType: "store",
  debug: true,
  logPatches: true,
});
```

#### `loadSchema`

```ts
import { loadSchema } from "@shopware/api-gen";

await loadSchema({
  cwd: process.cwd(),
  filename: "storeApiSchema.json",
  apiType: "store",
});
```

#### `validateJson`

```ts
import { validateJson } from "@shopware/api-gen";

await validateJson({
  cwd: process.cwd(),
  filename: "storeApiSchema.json",
  apiType: "store",
  logPatches: true,
  debug: true,
});
```

#### `split`

```ts
import { split } from "@shopware/api-gen";

await split({
  schemaFile: "path/to/your/schema.json",
  outputDir: "path/to/output/directory",
  splitBy: "tags", // or "paths"
  // filterBy: "TagName" // optional filter
});
```

> [!NOTE]  
> Make sure that the required environment variables are set for the node process when executing commands programmatically.

## Links

- [📘 Documentation](https://developer.shopware.com/frontends)

- [👥 Community Discord](https://discord.com/channels/1308047705309708348/1405501315160739951) (`#composable-frontend` channel)

<!-- AUTO GENERATED CHANGELOG -->

## Changelog

Full changelog for stable version is available [here](https://github.com/shopware/frontends/blob/main/packages/api-gen/CHANGELOG.md)

### Latest changes: 1.6.1

### Patch Changes

- [#2891](https://github.com/shopware/frontends/pull/2891) [`3bcbaba`](https://github.com/shopware/frontends/commit/3bcbaba14dfd3d0f28b9c73ed0e1d6186626e1b1) Thanks [@patzick](https://github.com/patzick)! - Declare `dotenv` as a runtime dependency. It was imported (`dotenv/config`) but not declared, so the build inlined whatever version pnpm happened to hoist from other packages; it is now an external dependency pinned to `18.0.10`, like the package's other runtime dependencies.

- [#2907](https://github.com/shopware/frontends/pull/2907) [`a9960b8`](https://github.com/shopware/frontends/commit/a9960b825ecc3c520cef5664f2d573fedb42ce13) Thanks [@mkucmus](https://github.com/mkucmus)! - Keep nullable string fields in generated `translated` types. A property typed `["string", "null"]` now becomes `null | string` in `translated` instead of being left out, so a schema that marks `Media.alt` nullable no longer drops `alt` from `Media["translated"]`. With the current Store API schema this also adds `uneceCode` to `Unit["translated"]`.
- Updated dependencies [[`f224dc5`](https://github.com/shopware/frontends/commit/f224dc517e6ad71a97ee66313eb2a3f167692062)]:
  - @shopware/api-client@1.8.1
