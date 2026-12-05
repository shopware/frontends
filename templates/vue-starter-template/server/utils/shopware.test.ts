import { expect, it, vi } from "vitest";

import { createServerApiClient } from "./shopware";

const TOKEN = "0123456789abcdef0123456789abcdef";
const createAPIClient = vi.hoisted(() => vi.fn());

vi.mock("@shopware/api-client", () => ({ createAPIClient }));
vi.stubGlobal("useRuntimeConfig", () => ({
  public: {
    shopware: {
      endpoint: "https://api.example.com/store-api",
      accessToken: "access-key",
    },
  },
}));

it("hands the context token to the Store API client", () => {
  createServerApiClient({ contextToken: TOKEN });

  expect(createAPIClient).toHaveBeenCalledWith(
    expect.objectContaining({ contextToken: TOKEN }),
  );
});
