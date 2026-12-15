import { encodeForQuery } from "@shopware/api-client/helpers";
import { describe, expect, it, vi } from "vitest";
import { ref } from "vue";

import { useNavigationSearch, useSessionContext } from "#imports";

import { useSetup } from "../_test";

vi.mock("../useSessionContext/useSessionContext.ts");
const sessionContext = ref();

vi.mocked(useSessionContext).mockReturnValue({
  sessionContext,
} as unknown as ReturnType<typeof useSessionContext>);

const mockedResponse = {
  translated: [],
  createdAt: "2020-08-06T06:26:42.505+00:00",
  updatedAt: "2022-08-03T08:07:03.941+00:00",
  salesChannelId: "98432def39fc4624b33213a56b8c944d",
  languageId: "2fbb5fe2e29a4d70aa5854ce7ce3e20b",
  routeName: "frontend.detail.page",
  foreignKey: "e05e9340aff4484f9009646dfd572df9",
  pathInfo: "/detail/e05e9340aff4484f9009646dfd572df9",
  seoPathInfo: "Fred-3-Burner-Gas-Grill/941044",
  isCanonical: true,
  isModified: false,
  isDeleted: false,
  isValid: null,
  url: null,
  customFields: null,
  id: "59d47f52be96461193a3d6fcf2fe46e6",
  apiAlias: "seo_url",
};

function pathInfoFilter(technicalPath: string, headlessPath: string) {
  return {
    type: "multi",
    operator: "or",
    queries: [
      { type: "equals", field: "pathInfo", value: technicalPath },
      { type: "equals", field: "pathInfo", value: headlessPath },
    ],
  };
}

describe("useNavigationSearch", () => {
  it("should resolve path from api response", async () => {
    const { vm, injections } = useSetup(useNavigationSearch);
    injections.apiClient.invoke.mockResolvedValue({
      data: {
        elements: [mockedResponse],
      },
    });

    expect(await vm.resolvePath("/test")).toStrictEqual(mockedResponse);
    expect(injections.apiClient.invoke).toHaveBeenCalledWith(
      expect.stringContaining("readSeoUrl"),
      expect.objectContaining({
        body: {
          filter: [
            {
              type: "equals",
              field: "seoPathInfo",
              value: "test",
            },
          ],
        },
      }),
    );
  });
  it("should map headless sales channel route names to storefront route names", async () => {
    const { vm, injections } = useSetup(useNavigationSearch);
    injections.apiClient.invoke.mockResolvedValue({
      data: {
        elements: [
          {
            ...mockedResponse,
            routeName: "store-api.product.detail",
            pathInfo: "/store-api/product/e05e9340aff4484f9009646dfd572df9",
          },
        ],
      },
    });

    await expect(
      vm.resolvePath("/Fred-3-Burner-Gas-Grill/941044"),
    ).resolves.toMatchObject({
      routeName: "frontend.detail.page",
      foreignKey: "e05e9340aff4484f9009646dfd572df9",
    });
  });
  it("should resolve technical url", async () => {
    const { vm, injections } = useSetup(useNavigationSearch);
    injections.apiClient.invoke.mockResolvedValue({ data: { elements: [] } });

    await expect(vm.resolvePath("/landingPage/test")).resolves.toMatchObject({
      routeName: "frontend.landing.page",
      foreignKey: "test",
    });

    expect(injections.apiClient.invoke).toHaveBeenCalledWith(
      expect.stringContaining("readSeoUrl"),
      expect.objectContaining({
        body: {
          filter: [
            pathInfoFilter("/landingPage/test", "/store-api/landing-page/test"),
          ],
        },
      }),
    );
  });
  it("should resolve technical url with trailing slash", async () => {
    const { vm, injections } = useSetup(useNavigationSearch);
    injections.apiClient.invoke.mockResolvedValue({ data: { elements: [] } });

    await expect(vm.resolvePath("/detail/test/")).resolves.toMatchObject({
      routeName: "frontend.detail.page",
      foreignKey: "test",
    });

    expect(injections.apiClient.invoke).toHaveBeenCalledWith(
      expect.stringContaining("readSeoUrl"),
      expect.objectContaining({
        body: {
          filter: [pathInfoFilter("/detail/test", "/store-api/product/test")],
        },
      }),
    );
  });
  it("should resolve technical url to the SEO URL of a headless sales channel", async () => {
    const { vm, injections } = useSetup(useNavigationSearch);
    injections.apiClient.invoke.mockResolvedValue({
      data: {
        elements: [
          {
            ...mockedResponse,
            routeName: "store-api.product.detail",
            pathInfo: "/store-api/product/e05e9340aff4484f9009646dfd572df9",
          },
        ],
      },
    });

    await expect(
      vm.resolvePath("/detail/e05e9340aff4484f9009646dfd572df9"),
    ).resolves.toMatchObject({
      routeName: "frontend.detail.page",
      foreignKey: "e05e9340aff4484f9009646dfd572df9",
      seoPathInfo: "Fred-3-Burner-Gas-Grill/941044",
    });
    expect(injections.apiClient.invoke).toHaveBeenCalledWith(
      expect.stringContaining("readSeoUrl"),
      expect.objectContaining({
        body: {
          filter: [
            pathInfoFilter(
              "/detail/e05e9340aff4484f9009646dfd572df9",
              "/store-api/product/e05e9340aff4484f9009646dfd572df9",
            ),
          ],
        },
      }),
    );
  });
  it("should map the customer group registration route of a headless sales channel", async () => {
    const { vm, injections } = useSetup(useNavigationSearch);
    injections.apiClient.invoke.mockResolvedValue({
      data: {
        elements: [
          {
            ...mockedResponse,
            routeName: "store-api.customer-group-registration.config",
            foreignKey: "group-id",
            pathInfo: "/store-api/customer-group-registration/config/group-id",
            seoPathInfo: "Trade-account",
          },
        ],
      },
    });

    await expect(vm.resolvePath("/Trade-account")).resolves.toMatchObject({
      routeName: "frontend.account.customer-group-registration.page",
      foreignKey: "group-id",
    });
  });
  it("should resolve a technical customer group registration url", async () => {
    const { vm, injections } = useSetup(useNavigationSearch);
    injections.apiClient.invoke.mockResolvedValue({ data: { elements: [] } });

    await expect(
      vm.resolvePath("/customer-group-registration/group-id"),
    ).resolves.toMatchObject({
      routeName: "frontend.account.customer-group-registration.page",
      foreignKey: "group-id",
    });
    expect(injections.apiClient.invoke).toHaveBeenCalledWith(
      expect.stringContaining("readSeoUrl"),
      expect.objectContaining({
        body: {
          filter: [
            pathInfoFilter(
              "/customer-group-registration/group-id",
              "/store-api/customer-group-registration/config/group-id",
            ),
          ],
        },
      }),
    );
  });
  it("should look up a CMS page path by its technical form only", async () => {
    const { vm, injections } = useSetup(useNavigationSearch);
    injections.apiClient.invoke.mockResolvedValue({ data: { elements: [] } });

    await vm.resolvePath("/page/cms/cms-page-id");

    expect(injections.apiClient.invoke).toHaveBeenCalledWith(
      expect.stringContaining("readSeoUrl"),
      expect.objectContaining({
        body: {
          filter: [
            {
              type: "equals",
              field: "pathInfo",
              value: "/page/cms/cms-page-id",
            },
          ],
        },
      }),
    );
  });
  it("should resolve navigation technical url by pathInfo", async () => {
    const { vm, injections } = useSetup(useNavigationSearch);
    const navigationSeoResponse = {
      ...mockedResponse,
      routeName: "frontend.navigation.page",
      foreignKey: "12b149be1e924fc45e4e43b5cdc49225",
      pathInfo: "/navigation/12b149be1e924fc45e4e43b5cdc49225",
    };
    injections.apiClient.invoke.mockResolvedValue({
      data: { elements: [navigationSeoResponse] },
    });

    expect(
      await vm.resolvePath("/navigation/12b149be1e924fc45e4e43b5cdc49225"),
    ).toStrictEqual(navigationSeoResponse);

    expect(injections.apiClient.invoke).toHaveBeenCalledWith(
      expect.stringContaining("readSeoUrl"),
      expect.objectContaining({
        body: {
          filter: [
            pathInfoFilter(
              "/navigation/12b149be1e924fc45e4e43b5cdc49225",
              "/store-api/category/12b149be1e924fc45e4e43b5cdc49225",
            ),
          ],
        },
      }),
    );
  });

  it("should synthesize navigation route when API returns no seo mapping for technical url", async () => {
    const { vm, injections } = useSetup(useNavigationSearch);
    injections.apiClient.invoke.mockResolvedValue({ data: { elements: [] } });

    await expect(
      vm.resolvePath("/navigation/12b149be1e924fc45e4e43b5cdc49225"),
    ).resolves.toMatchObject({
      routeName: "frontend.navigation.page",
      foreignKey: "12b149be1e924fc45e4e43b5cdc49225",
    });
  });

  it("should normalize navigation technical url with trailing slash", async () => {
    const { vm, injections } = useSetup(useNavigationSearch);
    injections.apiClient.invoke.mockResolvedValue({ data: { elements: [] } });

    await expect(
      vm.resolvePath("/navigation/12b149be1e924fc45e4e43b5cdc49225/"),
    ).resolves.toMatchObject({
      routeName: "frontend.navigation.page",
      foreignKey: "12b149be1e924fc45e4e43b5cdc49225",
    });

    expect(injections.apiClient.invoke).toHaveBeenCalledWith(
      expect.stringContaining("readSeoUrl"),
      expect.objectContaining({
        body: {
          filter: [
            pathInfoFilter(
              "/navigation/12b149be1e924fc45e4e43b5cdc49225",
              "/store-api/category/12b149be1e924fc45e4e43b5cdc49225",
            ),
          ],
        },
      }),
    );
  });

  it("should return null for non-technical path when API returns no mapping", async () => {
    const { vm, injections } = useSetup(useNavigationSearch);
    injections.apiClient.invoke.mockResolvedValue({ data: { elements: [] } });

    expect(
      await vm.resolvePath("/some-seo-path-that-does-not-exist"),
    ).toBeNull();
  });

  it("should return null when technical path has no seo row and does not match a resolvable segment", async () => {
    const { vm, injections } = useSetup(useNavigationSearch);
    injections.apiClient.invoke.mockResolvedValue({ data: { elements: [] } });

    expect(await vm.resolvePath("/navigation/cat/extra/segment")).toBeNull();
  });

  it("should not invoke api call for / search ", async () => {
    const { vm, injections } = useSetup(useNavigationSearch);
    injections.apiClient.invoke.mockResolvedValue({
      data: {
        elements: [mockedResponse],
      },
    });

    const result = await vm.resolvePath("/");
    expect(result).toMatchInlineSnapshot(`
      {
        "foreignKey": undefined,
        "routeName": "frontend.navigation.page",
      }
    `);
    expect(injections.apiClient.invoke).not.toHaveBeenCalled();
  });

  it("resolvePath with categoryId", async () => {
    const { vm } = useSetup(useNavigationSearch);
    sessionContext.value = {
      salesChannel: {
        navigationCategoryId: "categoryIdTest",
      },
    };

    expect(await vm.resolvePath("/")).toStrictEqual({
      foreignKey: "categoryIdTest",
      routeName: "frontend.navigation.page",
    });
  });

  it("uses the cacheable GET variant when cacheableReads is enabled", async () => {
    const { vm, injections } = useSetup(useNavigationSearch, {
      shopware: { cacheableReads: true },
    });
    injections.apiClient.invoke.mockResolvedValue({
      data: { elements: [mockedResponse] },
    });

    expect(await vm.resolvePath("/test")).toStrictEqual(mockedResponse);
    expect(injections.apiClient.invoke).toHaveBeenCalledWith(
      "readSeoUrlGet get /seo-url",
      {
        headers: { "sw-context-token": "" },
        query: {
          _criteria: encodeForQuery({
            filter: [
              {
                type: "equals",
                field: "seoPathInfo",
                value: "test",
              },
            ],
          }),
        },
      },
    );
  });
});
