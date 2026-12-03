import { beforeEach, describe, expect, it, vi } from "vitest";

import * as agenticHandoff from "../utils/agenticHandoff";

const UCP_PROFILE_LINK = '</.well-known/ucp>; rel="service-meta"';
const config = { public: { agenticHandoff: { enabled: true } } };

type RenderedResponse = { headers?: Record<string, string> };
type RenderHook = (
  response: RenderedResponse,
  context: { event: unknown },
) => void;

let render: RenderHook = () => {};

vi.stubGlobal("defineNitroPlugin", (plugin: unknown) => plugin);
for (const [name, helper] of Object.entries(agenticHandoff)) {
  vi.stubGlobal(name, helper);
}
vi.stubGlobal("useRuntimeConfig", () => config);

const { default: plugin } = await import("./ucp-link-header");
(plugin as unknown as (nitroApp: unknown) => void)({
  hooks: {
    hook: (_name: string, callback: RenderHook) => {
      render = callback;
    },
  },
});

function rendered(response: RenderedResponse) {
  render(response, { event: {} });

  return response.headers?.link;
}

beforeEach(() => {
  config.public.agenticHandoff.enabled = true;
});

describe("ucp-link-header", () => {
  it("announces the UCP profile on a rendered page", () => {
    expect(rendered({ headers: {} })).toBe(UCP_PROFILE_LINK);
    expect(rendered({})).toBe(UCP_PROFILE_LINK);
  });

  it("keeps a Link header the page already has", () => {
    const preload = "</font.woff2>; rel=preload";

    expect(rendered({ headers: { link: preload } })).toBe(
      `${preload}, ${UCP_PROFILE_LINK}`,
    );
  });

  it("announces nothing while the handoff is off", () => {
    config.public.agenticHandoff.enabled = false;

    expect(rendered({ headers: {} })).toBeUndefined();
  });
});
