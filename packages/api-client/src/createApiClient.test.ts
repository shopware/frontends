import {
  createApp,
  createError,
  eventHandler,
  getHeaders,
  readMultipartFormData,
  setHeader,
  toNodeListener,
} from "h3";
import type { App } from "h3";
import { listen } from "listhen";
import type { Listener } from "listhen";
import { afterAll, describe, expect, it, vi } from "vitest";

import type { operations } from "../api-types/storeApiTypes";
import { ApiClientError } from "./ApiError";
import { createAPIClient } from "./createAPIClient";
import { isTimeoutError } from "./isTimeoutError";

describe("createAPIClient", () => {
  const listeners: Listener[] = [];

  async function createPortAndGetUrl(appToCreate: App) {
    try {
      const listener = await listen(toNodeListener(appToCreate), {
        port: {
          portRange: [3600, 3699],
        },
      });
      listeners.push(listener);
      return listener.url;
    } catch (e) {
      console.error("Problem with port. Getting new one...", e);
      return createPortAndGetUrl(appToCreate);
    }
  }

  afterAll(async () => {
    for (const listener of listeners) {
      await listener.close().catch(console.error);
    }
  });

  it("should invoke requests with sw-access-key header and no context-token by default", async () => {
    const firstAppSpy = vi.fn().mockImplementation(() => {});
    const app = createApp().use(
      "/checkout/cart",
      eventHandler(async (event) => {
        const requestHeaders = getHeaders(event);
        firstAppSpy(requestHeaders);
        return {};
      }),
    );

    const baseURL = await createPortAndGetUrl(app);

    const client = createAPIClient<operations>({
      accessToken: "123",
      baseURL,
    });
    await client.invoke("readCart get /checkout/cart");
    expect(firstAppSpy).not.toHaveBeenCalledWith(
      expect.objectContaining({
        "sw-context-token": "",
      }),
    );
  });

  it("should invoke requests with sw-context-token header", async () => {
    const firstAppSpy = vi.fn().mockImplementation(() => {});
    const app = createApp().use(
      "/checkout/cart",
      eventHandler(async (event) => {
        const requestHeaders = getHeaders(event);
        firstAppSpy(requestHeaders);
        return {};
      }),
    );

    const baseURL = await createPortAndGetUrl(app);

    const client = createAPIClient<operations>({
      accessToken: "123",
      contextToken: "456",
      baseURL,
    });
    await client.invoke("readCart get /checkout/cart");

    expect(firstAppSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        "sw-access-key": "123",
        "sw-context-token": "456",
      }),
    );
  });

  it("should NOT invoke requests with sw-context-token header when not present", async () => {
    const seoUrlHeadersSpy = vi.fn().mockImplementation(() => {});
    const app = createApp().use(
      "/checkout/cart",
      eventHandler(async (event) => {
        const requestHeaders = getHeaders(event);
        seoUrlHeadersSpy(requestHeaders["sw-context-token"]);
        return {};
      }),
    );

    const baseURL = await createPortAndGetUrl(app);

    const client = createAPIClient<operations>({
      accessToken: "123",
      baseURL,
    });
    await client.invoke("readCart get /checkout/cart");

    expect(seoUrlHeadersSpy).toHaveBeenCalledWith(undefined);
  });

  it("should invoke onContextChanged method when context token is changed", async () => {
    const app = createApp()
      .use(
        "/checkout/cart",
        eventHandler(async (event) => {
          const requestHeaders = getHeaders(event);
          setHeader(
            event,
            "sw-context-token",
            String(requestHeaders["sw-context-token"]),
          );
          return {};
        }),
      )
      .use(
        "/context",
        eventHandler(async (event) => {
          setHeader(event, "sw-context-token", "789");
          return {};
        }),
      );

    const baseURL = await createPortAndGetUrl(app);

    const contextChangedMock = vi.fn().mockImplementation(() => {});

    const client = createAPIClient<operations>({
      accessToken: "123",
      contextToken: "456",
      baseURL,
    });
    client.hook("onContextChanged", contextChangedMock);

    await client.invoke("readCart get /checkout/cart");
    expect(contextChangedMock).not.toHaveBeenCalled();
    await client.invoke("readContext get /context");
    expect(contextChangedMock).toHaveBeenCalledWith("789");
  });

  it("should invoke onContextChanged only once", async () => {
    const app = createApp().use(
      "/context",
      eventHandler(async (event) => {
        setHeader(event, "sw-context-token", "789");
        return {};
      }),
    );

    const baseURL = await createPortAndGetUrl(app);

    const contextChangedMock = vi.fn().mockImplementation(() => {});

    const client = createAPIClient<operations>({
      accessToken: "123",
      contextToken: "456",
      baseURL,
    });
    client.hook("onContextChanged", contextChangedMock);

    await client.invoke("readContext get /context");
    expect(contextChangedMock).toHaveBeenCalledOnce();
    expect(contextChangedMock).toHaveBeenCalledWith("789");
  });

  it("should NOT adopt sw-context-token from publicly cacheable responses", async () => {
    // CacheableReads / CDN hits replay Cache-Control: public responses that may
    // still carry a guest sw-context-token from when the entry was stored.
    // Adopting that token would log the user out.
    const app = createApp().use(
      "/language",
      eventHandler(async (event) => {
        setHeader(event, "sw-context-token", "cached-guest-token");
        setHeader(
          event,
          "cache-control",
          "max-age=0, Public, s-maxage=1800, stale-while-revalidate=86400",
        );
        return { elements: [] };
      }),
    );

    const baseURL = await createPortAndGetUrl(app);
    const contextChangedMock = vi.fn().mockImplementation(() => {});

    const client = createAPIClient<operations>({
      accessToken: "123",
      contextToken: "logged-in-token",
      baseURL,
    });
    client.hook("onContextChanged", contextChangedMock);

    await client.invoke("readLanguagesGet get /language");

    expect(contextChangedMock).not.toHaveBeenCalled();
    expect(client.defaultHeaders["sw-context-token"]).toEqual(
      "logged-in-token",
    );
  });

  it("should still adopt sw-context-token from private session responses", async () => {
    const app = createApp().use(
      "/account/login",
      eventHandler(async (event) => {
        setHeader(event, "sw-context-token", "post-login-token");
        setHeader(
          event,
          "cache-control",
          "max-age=0, no-cache, private, s-maxage=0",
        );
        return {};
      }),
    );

    const baseURL = await createPortAndGetUrl(app);
    const contextChangedMock = vi.fn().mockImplementation(() => {});

    const client = createAPIClient<operations>({
      accessToken: "123",
      contextToken: "pre-login-token",
      baseURL,
    });
    client.hook("onContextChanged", contextChangedMock);

    await client.invoke("loginCustomer post /account/login", {
      body: { username: "user", password: "pass" },
    });

    expect(contextChangedMock).toHaveBeenCalledWith("post-login-token");
    expect(client.defaultHeaders["sw-context-token"]).toEqual(
      "post-login-token",
    );
  });

  it.each([
    { name: "replace the client token", contextToken: "logged-in-token" },
    { name: "set a token", contextToken: undefined },
  ])(
    "should NOT let a response to a request with an empty sw-context-token $name",
    async ({ contextToken }) => {
      const app = createApp().use(
        "/language",
        eventHandler(async (event) => {
          setHeader(event, "sw-context-token", "fresh-guest-token");
          return { elements: [] };
        }),
      );

      const baseURL = await createPortAndGetUrl(app);
      const contextChangedMock = vi.fn().mockImplementation(() => {});

      const client = createAPIClient<operations>({
        accessToken: "123",
        contextToken,
        baseURL,
      });
      client.hook("onContextChanged", contextChangedMock);

      await client.invoke("readLanguagesGet get /language", {
        // @ts-expect-error only the lowercase name is typed
        headers: { "Sw-Context-Token": "" },
      });

      expect(contextChangedMock).not.toHaveBeenCalled();
      expect(client.defaultHeaders["sw-context-token"]).toEqual(contextToken);
    },
  );

  it.each([
    { cacheControl: "no-cache, private", loginFirst: true },
    { cacheControl: "no-cache, private", loginFirst: false },
    { cacheControl: undefined, loginFirst: true },
    { cacheControl: undefined, loginFirst: false },
  ])(
    "should keep the token of a concurrent login over an anonymous read (cache-control: $cacheControl, login responds first: $loginFirst)",
    async ({ cacheControl, loginFirst }) => {
      const read = Promise.withResolvers<void>();
      const login = Promise.withResolvers<void>();
      const app = createApp()
        .use(
          "/language",
          eventHandler(async (event) => {
            await read.promise;
            setHeader(event, "sw-context-token", "fresh-guest-token");
            if (cacheControl) setHeader(event, "cache-control", cacheControl);
            return { elements: [] };
          }),
        )
        .use(
          "/account/login",
          eventHandler(async (event) => {
            await login.promise;
            setHeader(event, "sw-context-token", "login-token");
            return {};
          }),
        );

      const baseURL = await createPortAndGetUrl(app);

      const contextChangedMock = vi.fn().mockImplementation(() => {});

      const client = createAPIClient<operations>({
        accessToken: "123",
        baseURL,
      });
      client.hook("onContextChanged", contextChangedMock);

      const steps = [
        {
          release: read.resolve,
          request: client.invoke("readLanguagesGet get /language", {
            headers: { "sw-context-token": "" },
          }),
        },
        {
          release: login.resolve,
          request: client.invoke("loginCustomer post /account/login", {
            body: { username: "user", password: "pass" },
          }),
        },
      ];
      for (const { release, request } of loginFirst ? steps.reverse() : steps) {
        release();
        await request;
      }

      expect(contextChangedMock.mock.calls).toEqual([["login-token"]]);
      expect(client.defaultHeaders["sw-context-token"]).toEqual("login-token");
    },
  );

  it.each([
    {
      defaultHeaders: { "sw-context-token": "token" },
      headers: { "SW-CONTEXT-TOKEN": "" },
    },
    {
      defaultHeaders: { "Sw-Context-Token": "token" },
      headers: { "sw-context-token": "" },
    },
  ])(
    "should send no sw-context-token when an empty override has a different casing than the default",
    async ({ defaultHeaders, headers }) => {
      let receivedHeaders = {};
      const app = createApp().use(
        "/language",
        eventHandler(async (event) => {
          receivedHeaders = getHeaders(event);
          return { elements: [] };
        }),
      );

      const baseURL = await createPortAndGetUrl(app);

      const client = createAPIClient<operations>({
        accessToken: "123",
        defaultHeaders,
        baseURL,
      });

      await client.invoke("readLanguagesGet get /language", { headers });

      // node lowercases incoming header names, so this covers every casing
      expect(receivedHeaders).toHaveProperty("sw-access-key", "123");
      expect(receivedHeaders).not.toHaveProperty("sw-context-token");
    },
  );

  it.each([
    { name: "a language header", headers: { "sw-language-id": "language" } },
    {
      name: "the client's own token",
      headers: { "sw-context-token": "logged-in-token" },
    },
  ])(
    "should adopt sw-context-token from a request with $name",
    async ({ headers }) => {
      const app = createApp().use(
        "/language",
        eventHandler(async (event) => {
          setHeader(event, "sw-context-token", "new-token");
          return { elements: [] };
        }),
      );

      const baseURL = await createPortAndGetUrl(app);

      const client = createAPIClient<operations>({
        accessToken: "123",
        contextToken: "logged-in-token",
        baseURL,
      });

      await client.invoke("readLanguagesGet get /language", { headers });

      expect(client.defaultHeaders["sw-context-token"]).toEqual("new-token");
    },
  );

  it("should adopt sw-context-token from requests sent before the client had one", async () => {
    const loginReleased = Promise.withResolvers<void>();
    const app = createApp()
      .use(
        "/context",
        eventHandler(async (event) => {
          setHeader(event, "sw-context-token", "first-token");
          return {};
        }),
      )
      .use(
        "/account/login",
        eventHandler(async (event) => {
          await loginReleased.promise;
          setHeader(event, "sw-context-token", "login-token");
          return {};
        }),
      );

    const baseURL = await createPortAndGetUrl(app);

    const client = createAPIClient<operations>({
      accessToken: "123",
      baseURL,
    });

    const login = client.invoke("loginCustomer post /account/login", {
      body: { username: "user", password: "pass" },
    });
    await client.invoke("readContext get /context");
    expect(client.defaultHeaders["sw-context-token"]).toEqual("first-token");
    loginReleased.resolve();
    await login;

    expect(client.defaultHeaders["sw-context-token"]).toEqual("login-token");
  });

  it.each([
    {
      name: "a login",
      route: "/account/login",
      operation: "loginCustomer post /account/login",
      token: { contextToken: "old-token" },
    },
    {
      name: "a logout",
      route: "/account/logout",
      operation: "logoutCustomer post /account/logout",
      token: { contextToken: "old-token" },
    },
    {
      name: "a login with a default header in another casing",
      route: "/account/login",
      operation: "loginCustomer post /account/login",
      token: { defaultHeaders: { "Sw-Context-Token": "old-token" } },
    },
  ] as const)(
    "should NOT go back to the old token when a response arrives after $name",
    async ({ route, operation, token }) => {
      const cartReleased = Promise.withResolvers<void>();
      const contextTokens: (string | undefined)[] = [];
      const app = createApp()
        .use(
          "/checkout/cart",
          eventHandler(async (event) => {
            const { "sw-context-token": sentToken } = getHeaders(event);
            await cartReleased.promise;
            setHeader(event, "sw-context-token", String(sentToken));
            return {};
          }),
        )
        .use(
          route,
          eventHandler(async (event) => {
            setHeader(event, "sw-context-token", "new-token");
            return {};
          }),
        )
        .use(
          "/context",
          eventHandler(async (event) => {
            contextTokens.push(getHeaders(event)["sw-context-token"]);
            return {};
          }),
        );

      const baseURL = await createPortAndGetUrl(app);
      const contextChangedMock = vi.fn().mockImplementation(() => {});

      const client = createAPIClient<operations>({
        accessToken: "123",
        ...token,
        baseURL,
      });
      client.hook("onContextChanged", contextChangedMock);

      const cart = client.invoke("readCart get /checkout/cart");
      await client.invoke(operation, {
        body: { username: "test", password: "test" },
      });
      cartReleased.resolve();
      await cart;
      await client.invoke("readContext get /context");

      expect(contextChangedMock.mock.calls).toEqual([["new-token"]]);
      expect(contextTokens).toEqual(["new-token"]);
    },
  );

  it("should adopt the sw-context-token that a request sets itself", async () => {
    const app = createApp().use(
      "/context",
      eventHandler(async (event) => {
        const { "sw-context-token": sentToken } = getHeaders(event);
        setHeader(event, "sw-context-token", String(sentToken));
        return {};
      }),
    );

    const baseURL = await createPortAndGetUrl(app);

    const client = createAPIClient<operations>({
      accessToken: "123",
      contextToken: "guest-token",
      baseURL,
    });

    await client.invoke("readContext get /context", {
      headers: { "sw-context-token": "other-session" },
    });

    expect(client.defaultHeaders["sw-context-token"]).toEqual("other-session");
  });

  it("should NOT invoke onContextChanged method when no context header is set in response", async () => {
    const app = createApp().use(
      "/context",
      eventHandler(async () => {
        return {};
      }),
    );

    const baseURL = await createPortAndGetUrl(app);

    const contextChangedMock = vi.fn().mockImplementation(() => {});

    const client = createAPIClient<operations>({
      accessToken: "123",
      contextToken: "456",
      baseURL,
    });

    client.hook("onContextChanged", contextChangedMock);

    await client.invoke("readContext get /context");
    expect(contextChangedMock).not.toHaveBeenCalled();
  });

  it("should throw error when there is a problem with request", async () => {
    const app = createApp().use(
      "/checkout/cart",
      eventHandler(async () => {
        throw createError({
          statusCode: 500,
        });
      }),
    );

    const baseURL = await createPortAndGetUrl(app);

    const client = createAPIClient<operations>({
      accessToken: "123",
      baseURL,
    });

    await expect(() =>
      client.invoke("readCart get /checkout/cart"),
    ).rejects.toThrowErrorMatchingInlineSnapshot(
      "[ApiClientError: Failed request]",
    );
  });

  it(`should by default include "Accept" header with "application/json" value`, async () => {
    const seoUrlHeadersSpy = vi.fn().mockImplementation(() => {});
    const app = createApp().use(
      "/checkout/cart",
      eventHandler(async (event) => {
        const requestHeaders = getHeaders(event);
        seoUrlHeadersSpy(requestHeaders);
        return {};
      }),
    );

    const baseURL = await createPortAndGetUrl(app);

    const client = createAPIClient<operations>({
      accessToken: "123",
      contextToken: "456",
      baseURL,
    });

    await client.invoke("readCart get /checkout/cart");

    expect(seoUrlHeadersSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        accept: "application/json",
      }),
    );
  });

  it("should change default headers", async () => {
    const seoUrlheadersSpy = vi.fn().mockImplementation(() => {});
    const app = createApp().use(
      "/checkout/cart",
      eventHandler(async (event) => {
        const requestHeaders = getHeaders(event);
        seoUrlheadersSpy(requestHeaders);
        return {};
      }),
    );

    const baseURL = await createPortAndGetUrl(app);

    const client = createAPIClient<operations>({
      accessToken: "123",
      contextToken: "456",
      baseURL,
    });

    client.defaultHeaders.apply({ "sw-language-id": "my-language-id" });
    await client.invoke("readCart get /checkout/cart");

    expect(seoUrlheadersSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        "sw-language-id": "my-language-id",
      }),
    );
  });

  it("should apply headers from the request when overriding default one", async () => {
    const seoUrlheadersSpy = vi.fn().mockImplementation(() => {});
    const app = createApp().use(
      "/checkout/cart",
      eventHandler(async (event) => {
        const requestHeaders = getHeaders(event);
        seoUrlheadersSpy(requestHeaders);
        return {};
      }),
    );

    const baseURL = await createPortAndGetUrl(app);

    const client = createAPIClient<operations>({
      accessToken: "123",
      contextToken: "456",
      baseURL,
    });

    client.defaultHeaders.apply({ "sw-language-id": "my-language-id" });
    await client.invoke("readCart get /checkout/cart", {
      headers: {
        "sw-language-id": "my-changed-language-id",
      },
    });

    expect(seoUrlheadersSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        "sw-language-id": "my-changed-language-id",
      }),
    );
  });

  it("should let the runtime set multipart/form-data with a boundary for FormData bodies", async () => {
    const contentTypeSpy = vi.fn().mockImplementation(() => {});
    const app = createApp().use(
      "/core/upload",
      eventHandler(async (event) => {
        const requestHeaders = getHeaders(event);
        contentTypeSpy(requestHeaders);
        return {};
      }),
    );

    const baseURL = await createPortAndGetUrl(app);

    const client = createAPIClient<operations>({
      accessToken: "123",
      contextToken: "456",
      baseURL,
    });

    const formData = new FormData();
    formData.append("file", new Blob(["file-content"]), "file.txt");

    // @ts-expect-error this endpoint does not exist
    await client.invoke("fileUpload post /core/upload", {
      // a manually set multipart/form-data has no boundary and must be replaced
      headers: {
        "Content-Type": "multipart/form-data",
      },
      body: formData,
    });

    expect(contentTypeSpy).toHaveBeenCalledTimes(1);
    const headers = contentTypeSpy.mock.calls[0]?.[0];
    expect(headers).toBeDefined();
    expect(headers).toMatchObject({
      accept: "application/json",
      "sw-access-key": "123",
      "sw-context-token": "456",
    });
    // The default application/json (and the boundary-less multipart) must be
    // gone, replaced by a runtime-generated multipart/form-data + boundary.
    expect(headers?.["content-type"]).toMatch(
      /^multipart\/form-data; boundary=/,
    );
  });

  it("should deliver a parseable upload even when the caller mislabels it as JSON", async () => {
    // The runtime serializes FormData as multipart and generates the boundary,
    // but that boundary only reaches the server through the Content-Type. An
    // explicit application/json would strand it and the upload would fail
    // silently, so it has to be dropped too.
    const uploadSpy = vi.fn().mockImplementation(() => {});
    const app = createApp().use(
      "/core/upload",
      eventHandler(async (event) => {
        uploadSpy({
          contentType: getHeaders(event)["content-type"],
          parts: await readMultipartFormData(event),
        });
        return {};
      }),
    );

    const baseURL = await createPortAndGetUrl(app);

    const client = createAPIClient<operations>({
      accessToken: "123",
      contextToken: "456",
      baseURL,
    });

    const formData = new FormData();
    formData.append("file", new Blob(["file-content"]), "file.txt");

    // @ts-expect-error this endpoint does not exist
    await client.invoke("fileUpload post /core/upload", {
      headers: {
        "Content-Type": "application/json",
      },
      body: formData,
    });

    expect(uploadSpy).toHaveBeenCalledTimes(1);
    const upload = uploadSpy.mock.calls[0]?.[0];
    expect(upload?.contentType).toMatch(/^multipart\/form-data; boundary=/);
    // the server can actually read the file back out
    expect(upload?.parts).toHaveLength(1);
    expect(upload?.parts?.[0]?.filename).toBe("file.txt");
    expect(upload?.parts?.[0]?.data.toString()).toBe("file-content");
  });

  it("should trigger success callback", async () => {
    const app = createApp().use(
      "/context",
      eventHandler(async () => {
        return {};
      }),
    );

    const baseURL = await createPortAndGetUrl(app);

    const successCallback = vi.fn().mockImplementation(() => {});

    const client = createAPIClient<operations>({
      accessToken: "123",
      contextToken: "456",
      baseURL,
    });

    client.hook("onSuccessResponse", successCallback);

    await client.invoke("readContext get /context");
    expect(successCallback).toHaveBeenCalled();
  });

  it("should trigger fail callback", async () => {
    const app = createApp().use(
      "/context",
      eventHandler(async () => {
        throw createError({ status: 500 });
      }),
    );

    const baseURL = await createPortAndGetUrl(app);

    const errorCallback = vi.fn().mockImplementation(() => {});

    const client = createAPIClient<operations>({
      accessToken: "123",
      contextToken: "456",
      baseURL,
    });

    client.hook("onResponseError", errorCallback);

    await expect(
      client.invoke("readContext get /context"),
    ).rejects.toThrowErrorMatchingInlineSnapshot(
      "[ApiClientError: Failed request]",
    );

    expect(errorCallback).toHaveBeenCalled();
  });

  it("should allow to abort request", async () => {
    const app = createApp().use(
      "/context",
      eventHandler(async () => {
        await new Promise((resolve) => {
          setTimeout(() => {
            resolve(createError({ status: 408 }));
          }, 1000 * 2);
        });
      }),
    );

    const baseURL = await createPortAndGetUrl(app);

    const client = createAPIClient<operations>({
      baseURL,
      accessToken: "123",
      contextToken: "456",
    });

    const controller = new AbortController();

    const request = client.invoke("readContext get /context", {
      fetchOptions: {
        signal: controller.signal,
      },
    });

    controller.abort();

    await expect(request).rejects.toThrowErrorMatchingInlineSnapshot(
      `[FetchError: [GET] "${baseURL}context": <no response> This operation was aborted]`,
    );
  });

  describe("fetchOptions", () => {
    /**
     * The merged timeout only shows up as a timer, so the release has to be
     * observed through the timer itself rather than through the response.
     */
    async function releasedTimers(
      timeout: number,
      run: () => Promise<unknown>,
    ) {
      const armTimer = vi.spyOn(globalThis, "setTimeout");
      const releaseTimer = vi.spyOn(globalThis, "clearTimeout");
      try {
        await run().catch(() => {});

        const armed = armTimer.mock.calls
          .map((call, index) =>
            call[1] === timeout
              ? armTimer.mock.results[index]?.value
              : undefined,
          )
          .filter((timer) => timer !== undefined);

        return {
          armed: armed.length,
          released: armed.filter((timer) =>
            releaseTimer.mock.calls.some(([released]) => released === timer),
          ).length,
        };
      } finally {
        armTimer.mockRestore();
        releaseTimer.mockRestore();
      }
    }

    it("should enforce the timeout for API requests when a timeout is provided", async () => {
      const app = createApp().use(
        "/slow-endpoint",
        eventHandler(async () => {
          await new Promise((resolve) => setTimeout(resolve, 100));
          return { message: "This should never be returned" };
        }),
      );

      const baseURL = await createPortAndGetUrl(app);

      const client = createAPIClient<operations>({
        accessToken: "123",
        fetchOptions: {
          timeout: 50,
        },
        baseURL,
      });

      await expect(
        // @ts-expect-error this endpoint does not exist
        client.invoke("testTimeout get /slow-endpoint", {}),
      ).rejects.toThrowErrorMatchingInlineSnapshot(
        `[FetchError: [GET] "${baseURL}slow-endpoint": <no response> [TimeoutError]: The operation was aborted due to timeout]`,
      );
    });

    it("should complete request if timeout is not provided and endpoint resolves", async () => {
      const app = createApp().use(
        "/fast-endpoint",
        eventHandler(async () => {
          await new Promise((resolve) => setTimeout(resolve, 50));
          return { message: "Request succeeded" };
        }),
      );

      const baseURL = await createPortAndGetUrl(app);

      const client = createAPIClient<operations>({
        accessToken: "123",
        baseURL,
      });

      // @ts-expect-error this endpoint does not exist
      const response = await client.invoke("testNoTimeout get /fast-endpoint");

      expect(response).toEqual({
        data: { message: "Request succeeded" },
        status: 200,
      });
    });

    it("should complete request if timeout is larger than the time it took to resolve the request", async () => {
      const app = createApp().use(
        "/fast-endpoint",
        eventHandler(async () => {
          await new Promise((resolve) => setTimeout(resolve, 50));
          return { message: "Request succeeded" };
        }),
      );

      const baseURL = await createPortAndGetUrl(app);

      const client = createAPIClient<operations>({
        accessToken: "123",
        fetchOptions: {
          timeout: 100,
        },
        baseURL,
      });

      // @ts-expect-error this endpoint does not exist
      const response = await client.invoke("testTimeout get /fast-endpoint");

      expect(response).toEqual({
        data: { message: "Request succeeded" },
        status: 200,
      });
    });

    it("should use per-request timeout instead of client default timeout", async () => {
      const app = createApp().use(
        "/override-endpoint",
        eventHandler(async () => {
          await new Promise((resolve) => setTimeout(resolve, 150));
          return { message: "Request succeeded" };
        }),
      );

      const baseURL = await createPortAndGetUrl(app);

      const client = createAPIClient<operations>({
        accessToken: "123",
        fetchOptions: {
          timeout: 100,
        },
        baseURL,
      });

      const response = await client.invoke(
        // @ts-expect-error this endpoint does not exist
        "testOverrideTimeout get /override-endpoint",
        {
          fetchOptions: { timeout: 200 },
        },
      );

      expect(response).toEqual({
        data: { message: "Request succeeded" },
        status: 200,
      });
    });

    it("should fail when per-request timeout is smaller than endpoint response time", async () => {
      const app = createApp().use(
        "/override-endpoint",
        eventHandler(async () => {
          await new Promise((resolve) => setTimeout(resolve, 150));
          return { message: "Request succeeded" };
        }),
      );

      const baseURL = await createPortAndGetUrl(app);

      const client = createAPIClient<operations>({
        accessToken: "123",
        fetchOptions: {
          timeout: 200,
        },
        baseURL,
      });

      await expect(
        // @ts-expect-error this endpoint does not exist
        client.invoke("testOverrideTimeout get /override-endpoint", {
          fetchOptions: { timeout: 100 },
        }),
      ).rejects.toThrowErrorMatchingInlineSnapshot(
        `[FetchError: [GET] "${baseURL}override-endpoint": <no response> [TimeoutError]: The operation was aborted due to timeout]`,
      );
    });

    it("should abort through the client timeout when no signal is set", async () => {
      const app = createApp().use(
        "/slow-endpoint",
        eventHandler(async () => {
          await new Promise((resolve) => setTimeout(resolve, 300));
          return { message: "This should never be returned" };
        }),
      );

      const baseURL = await createPortAndGetUrl(app);

      const client = createAPIClient<operations>({
        accessToken: "123",
        fetchOptions: { timeout: 50 },
        baseURL,
      });

      const error = await client
        // @ts-expect-error this endpoint does not exist
        .invoke("testTimeoutShape get /slow-endpoint", {})
        .catch((caught: unknown) => caught as Error & { status?: number });

      expect(isTimeoutError(error)).toBe(true);
      expect(error.status).toBeUndefined();
      expect(error).not.toBeInstanceOf(ApiClientError);
    });

    it("should abort through the client timeout when a per-request signal is set", async () => {
      const app = createApp().use(
        "/slow-endpoint",
        eventHandler(async () => {
          await new Promise((resolve) => setTimeout(resolve, 300));
          return { message: "This should never be returned" };
        }),
      );

      const baseURL = await createPortAndGetUrl(app);

      const client = createAPIClient<operations>({
        accessToken: "123",
        fetchOptions: { timeout: 50 },
        baseURL,
      });

      const error = await client
        // @ts-expect-error this endpoint does not exist
        .invoke("testSignalAndTimeout get /slow-endpoint", {
          fetchOptions: { signal: new AbortController().signal },
        })
        .catch((caught: unknown) => caught as Error & { status?: number });

      expect(isTimeoutError(error)).toBe(true);
      expect(error.status).toBeUndefined();
      expect(error).not.toBeInstanceOf(ApiClientError);
    });

    it("should abort through a per-request timeout when a per-request signal is set", async () => {
      const app = createApp().use(
        "/slow-endpoint",
        eventHandler(async () => {
          await new Promise((resolve) => setTimeout(resolve, 300));
          return { message: "This should never be returned" };
        }),
      );

      const baseURL = await createPortAndGetUrl(app);

      const client = createAPIClient<operations>({
        accessToken: "123",
        baseURL,
      });

      const error = await client
        // @ts-expect-error this endpoint does not exist
        .invoke("testSignalAndRequestTimeout get /slow-endpoint", {
          fetchOptions: { signal: new AbortController().signal, timeout: 50 },
        })
        .catch((caught: unknown) => caught);

      expect(isTimeoutError(error)).toBe(true);
    });

    it("should let a per-request signal abort while a client timeout is configured", async () => {
      const app = createApp().use(
        "/slow-endpoint",
        eventHandler(async () => {
          await new Promise((resolve) => setTimeout(resolve, 300));
          return { message: "This should never be returned" };
        }),
      );

      const baseURL = await createPortAndGetUrl(app);

      const client = createAPIClient<operations>({
        accessToken: "123",
        fetchOptions: { timeout: 5000 },
        baseURL,
      });

      const controller = new AbortController();
      const request = client.invoke(
        // @ts-expect-error this endpoint does not exist
        "testSignalAborts get /slow-endpoint",
        { fetchOptions: { signal: controller.signal } },
      );
      controller.abort();

      const error = await request.catch((caught: unknown) => caught);

      expect(isTimeoutError(error)).toBe(false);
      expect(error).toBeInstanceOf(Error);
      expect((error as Error).message).toMatch(/aborted/i);
    });

    it("should keep the caller's signal alone where AbortSignal.any is missing", async () => {
      const app = createApp().use(
        "/slow-endpoint",
        eventHandler(async () => {
          await new Promise((resolve) => setTimeout(resolve, 150));
          return { message: "Request succeeded" };
        }),
      );

      const baseURL = await createPortAndGetUrl(app);

      const client = createAPIClient<operations>({
        accessToken: "123",
        fetchOptions: { timeout: 50 },
        baseURL,
      });

      const combine = AbortSignal.any;
      Object.defineProperty(AbortSignal, "any", {
        value: undefined,
        configurable: true,
        writable: true,
      });
      try {
        const response = await client.invoke(
          // @ts-expect-error this endpoint does not exist
          "testWithoutAbortSignalAny get /slow-endpoint",
          { fetchOptions: { signal: new AbortController().signal } },
        );

        expect(response).toEqual({
          data: { message: "Request succeeded" },
          status: 200,
        });
      } finally {
        Object.defineProperty(AbortSignal, "any", {
          value: combine,
          configurable: true,
          writable: true,
        });
      }
    });

    it.each([
      { level: "client", clientTimeout: 50.5, requestTimeout: undefined },
      { level: "per-request", clientTimeout: undefined, requestTimeout: 0.5 },
    ])(
      "should round a fractional $level timeout up when combining it with a signal",
      async ({ clientTimeout, requestTimeout }) => {
        const app = createApp().use(
          "/slow-endpoint",
          eventHandler(async () => {
            await new Promise((resolve) => setTimeout(resolve, 300));
            return { message: "This should never be returned" };
          }),
        );

        const baseURL = await createPortAndGetUrl(app);

        const client = createAPIClient<operations>({
          accessToken: "123",
          fetchOptions: { timeout: clientTimeout },
          baseURL,
        });

        const error = await client
          // @ts-expect-error this endpoint does not exist
          .invoke("testFractionalTimeout get /slow-endpoint", {
            fetchOptions: {
              signal: new AbortController().signal,
              timeout: requestTimeout,
            },
          })
          .catch((caught: unknown) => caught);

        expect(isTimeoutError(error)).toBe(true);
      },
    );

    it("should not abort a stalled body when no signal is set", async () => {
      let releaseResponse: (() => void) | undefined;
      const app = createApp().use(
        "/stalled-body",
        eventHandler((event) => {
          const response = event.node.res;
          response.writeHead(200, { "content-type": "application/json" });
          response.write('{"message":');
          releaseResponse = () => response.end('"released"}');
          return new Promise<never>(() => {});
        }),
      );

      const baseURL = await createPortAndGetUrl(app);

      const client = createAPIClient<operations>({
        accessToken: "123",
        fetchOptions: { timeout: 100 },
        baseURL,
      });

      const request = client
        // @ts-expect-error this endpoint does not exist
        .invoke("testStalledBody get /stalled-body", {})
        .then(
          () => "settled",
          () => "settled",
        );
      const outcome = await Promise.race([
        request,
        new Promise<string>((resolve) =>
          setTimeout(() => resolve("pending"), 400),
        ),
      ]);
      releaseResponse?.();
      await request;

      expect(outcome).toBe("pending");
    });

    it("should time out while reading a stalled body when a signal is set", async () => {
      let releaseResponse: (() => void) | undefined;
      const app = createApp().use(
        "/stalled-body",
        eventHandler((event) => {
          const response = event.node.res;
          response.writeHead(200, { "content-type": "application/json" });
          response.write('{"message":');
          releaseResponse = () => response.end('"released"}');
          return new Promise<never>(() => {});
        }),
      );

      const baseURL = await createPortAndGetUrl(app);

      const client = createAPIClient<operations>({
        accessToken: "123",
        fetchOptions: { timeout: 100 },
        baseURL,
      });

      const error = await client
        // @ts-expect-error this endpoint does not exist
        .invoke("testStalledBodyWithSignal get /stalled-body", {
          fetchOptions: { signal: new AbortController().signal },
        })
        .catch((caught: unknown) => caught as { status?: number });
      releaseResponse?.();

      expect(isTimeoutError(error)).toBe(true);
      expect(error.status).toBeUndefined();
    });

    it.each([
      ["negative", -5],
      ["infinite", Number.POSITIVE_INFINITY],
      ["NaN", Number.NaN],
    ])(
      "ignores a %s timeout instead of failing the request",
      async (_name, timeout) => {
        const app = createApp().use(
          "/fast-endpoint",
          eventHandler(async () => {
            await new Promise((resolve) => setTimeout(resolve, 50));
            return { message: "Request succeeded" };
          }),
        );

        const baseURL = await createPortAndGetUrl(app);

        const client = createAPIClient<operations>({
          accessToken: "123",
          baseURL,
        });

        const response = await client.invoke(
          // @ts-expect-error this endpoint does not exist
          "testInvalidTimeout get /fast-endpoint",
          {
            fetchOptions: { signal: new AbortController().signal, timeout },
          },
        );

        expect(response).toEqual({
          data: { message: "Request succeeded" },
          status: 200,
        });
      },
    );

    it("ignores an unusable client timeout instead of failing the request", async () => {
      const app = createApp().use(
        "/fast-endpoint",
        eventHandler(async () => {
          await new Promise((resolve) => setTimeout(resolve, 50));
          return { message: "Request succeeded" };
        }),
      );

      const baseURL = await createPortAndGetUrl(app);

      const client = createAPIClient<operations>({
        accessToken: "123",
        fetchOptions: { timeout: -5 },
        baseURL,
      });

      const response = await client.invoke(
        // @ts-expect-error this endpoint does not exist
        "testInvalidClientTimeout get /fast-endpoint",
        { fetchOptions: { signal: new AbortController().signal } },
      );

      expect(response).toEqual({
        data: { message: "Request succeeded" },
        status: 200,
      });
    });

    it.each([
      ["a request that resolves", 200, "Request succeeded"],
      ["a request that fails", 500, "Server error"],
    ])(
      "releases the timeout timer after %s",
      async (_name, status, message) => {
        const app = createApp().use(
          "/release-endpoint",
          eventHandler(async () => {
            await new Promise((resolve) => setTimeout(resolve, 20));
            if (status !== 200) throw createError({ status, message });
            return { message };
          }),
        );

        const baseURL = await createPortAndGetUrl(app);

        const client = createAPIClient<operations>({
          accessToken: "123",
          baseURL,
        });

        const timers = await releasedTimers(12345, () =>
          client.invoke(
            // @ts-expect-error this endpoint does not exist
            "testTimerRelease get /release-endpoint",
            {
              fetchOptions: {
                signal: new AbortController().signal,
                timeout: 12345,
              },
            },
          ),
        );

        expect(timers.armed).toBe(1);
        expect(timers.released).toBe(1);
      },
    );
  });

  describe("default header changes", () => {
    it("should invoke headers changed hook", async () => {
      const contextChangedMock = vi.fn();

      const client = createAPIClient<operations>({
        accessToken: "123",
        contextToken: "456",
        baseURL: "",
      });

      client.hook("onDefaultHeaderChanged", contextChangedMock);
      await client.defaultHeaders.apply({ "sw-language-id": "my-language-id" });
      expect(client.defaultHeaders["sw-language-id"]).toEqual("my-language-id");
      expect(contextChangedMock).toHaveBeenCalledWith(
        "sw-language-id",
        "my-language-id",
      );
    });

    it("context token headers change should invoke onContextChanged hook additionally", async () => {
      const contextChangedMock = vi.fn();
      const defaultHeaderChangedMock = vi.fn();

      const client = createAPIClient<operations>({
        accessToken: "123",
        contextToken: "456",
        baseURL: "",
      });

      client.hook("onDefaultHeaderChanged", defaultHeaderChangedMock);
      client.hook("onContextChanged", contextChangedMock);

      await client.defaultHeaders.apply({
        "sw-context-token": "some-new-context-token",
      });

      expect(client.defaultHeaders["sw-context-token"]).toEqual(
        "some-new-context-token",
      );

      expect(defaultHeaderChangedMock).toHaveBeenCalledWith(
        "sw-context-token",
        "some-new-context-token",
      );
      expect(contextChangedMock).toHaveBeenCalledWith("some-new-context-token");
    });
  });

  describe("change of baseConfig", () => {
    it("should change baseUrl, access token and invoke it properly", async () => {
      const firstAppSpy = vi.fn().mockImplementation(() => {});
      const app = createApp().use(
        "/checkout/cart",
        eventHandler(async (event) => {
          const requestHeaders = getHeaders(event);
          firstAppSpy(requestHeaders);
          return {};
        }),
      );

      const anotherAppSpy = vi.fn().mockImplementation(() => {});
      const app2 = createApp().use(
        "/checkout/cart",
        eventHandler(async (event) => {
          const requestHeaders = getHeaders(event);
          anotherAppSpy(requestHeaders);
          return {};
        }),
      );

      const baseURL = await createPortAndGetUrl(app);
      const baseURL2 = await createPortAndGetUrl(app2);

      const client = createAPIClient<operations>({
        accessToken: "123",
        contextToken: "456",
        baseURL,
      });

      await client.invoke("readCart get /checkout/cart");

      expect(firstAppSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          accept: "application/json",
        }),
      );

      client.updateBaseConfig({
        baseURL: baseURL2,
        accessToken: "NEW_TOKEN",
      });

      await client.invoke("readCart get /checkout/cart");

      expect(anotherAppSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          accept: "application/json",
          "sw-access-key": "NEW_TOKEN",
        }),
      );
    });

    it("should update only access token without recreating the fetch client", async () => {
      const appSpy = vi.fn().mockImplementation(() => {});
      const app = createApp().use(
        "/checkout/cart",
        eventHandler(async (event) => {
          const requestHeaders = getHeaders(event);
          appSpy(requestHeaders);
          return {};
        }),
      );

      const baseURL = await createPortAndGetUrl(app);

      const client = createAPIClient<operations>({
        accessToken: "123",
        baseURL,
      });

      client.updateBaseConfig({
        accessToken: "UPDATED_TOKEN",
      });

      await client.invoke("readCart get /checkout/cart");

      expect(appSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          "sw-access-key": "UPDATED_TOKEN",
        }),
      );

      expect(client.getBaseConfig()).toEqual({
        baseURL,
        accessToken: "UPDATED_TOKEN",
      });
    });

    it("should not recreate client when baseURL is the same", async () => {
      const appSpy = vi.fn().mockImplementation(() => {});
      const app = createApp().use(
        "/checkout/cart",
        eventHandler(async (event) => {
          const requestHeaders = getHeaders(event);
          appSpy(requestHeaders);
          return {};
        }),
      );

      const baseURL = await createPortAndGetUrl(app);

      const client = createAPIClient<operations>({
        accessToken: "123",
        baseURL,
      });

      client.updateBaseConfig({
        baseURL,
        accessToken: "CHANGED_TOKEN",
      });

      await client.invoke("readCart get /checkout/cart");

      expect(appSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          "sw-access-key": "CHANGED_TOKEN",
        }),
      );
    });

    it("should not update accessToken when it is the same", () => {
      const client = createAPIClient<operations>({
        accessToken: "SAME_TOKEN",
        baseURL: "https://example.com",
      });

      client.updateBaseConfig({
        accessToken: "SAME_TOKEN",
      });

      expect(client.getBaseConfig()).toEqual({
        baseURL: "https://example.com",
        accessToken: "SAME_TOKEN",
      });
    });

    it("should return current base configuration", () => {
      const client = createAPIClient<operations>({
        accessToken: "INITIAL_TOKEN",
        baseURL: "https://initial-url.com",
      });

      expect(client.getBaseConfig()).toEqual({
        baseURL: "https://initial-url.com",
        accessToken: "INITIAL_TOKEN",
      });

      client.updateBaseConfig({
        baseURL: "https://new-url.com",
        accessToken: "NEW_TOKEN",
      });

      expect(client.getBaseConfig()).toEqual({
        baseURL: "https://new-url.com",
        accessToken: "NEW_TOKEN",
      });
    });
  });
});
