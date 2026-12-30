import { createHooks } from "hookable";
import {
  type FetchContext,
  type FetchOptions,
  type FetchResponse,
  type ResponseType,
  ofetch,
} from "ofetch";

import type { operations } from "../api-types/storeApiTypes";
import { type ClientHeaders, createHeaders } from "./defaultHeaders";
import { errorInterceptor } from "./errorInterceptor";
import {
  type RequestHeaders,
  mergeRequestHeaders,
} from "./helpers/mergeRequestHeaders";
import { mergeSignalWithTimeout } from "./mergeSignalWithTimeout";
import { resolveRequestHeaders } from "./resolveRequestHeaders";
import { createPathWithParams } from "./transformPathToQuery";

type SimpleUnionOmit<T, K extends string | number | symbol> = T extends unknown
  ? Omit<T, K>
  : never;

type SimpleUnionPick<T, K extends keyof T> = T extends unknown
  ? Pick<T, K>
  : never;

type RenameByT<T, U> = {
  [
    K in keyof U as K extends keyof T ? (T[K] extends string ? T[K] : never) : K
  ]: K extends keyof U ? U[K] : never;
};

export type RequestReturnType<
  CURRENT_OPERATION extends {
    response: unknown;
    responseCode: number;
  },
> = RenameByT<
  { response: "data"; responseCode: "status" },
  SimpleUnionPick<CURRENT_OPERATION, "response" | "responseCode">
>;

export type RequestParameters<CURRENT_OPERATION> = SimpleUnionOmit<
  CURRENT_OPERATION,
  "response" | "responseCode"
>;
export type InvokeParameters<CURRENT_OPERATION> =
  RequestParameters<CURRENT_OPERATION> & {
    fetchOptions?: Pick<
      FetchOptions<"json">,
      | "cache"
      | "duplex"
      | "keepalive"
      | "priority"
      | "redirect"
      | "retry"
      | "retryDelay"
      | "retryStatusCodes"
      | "signal"
      | "timeout"
    >;
  };

type StoreInvokeParameters<CURRENT_OPERATION> =
  InvokeParameters<CURRENT_OPERATION> & {
    /** `"sw-context-token": ""` sends the request without the client's token. */
    headers?: { "sw-context-token"?: string };
  };

export type GlobalFetchOptions = Pick<
  FetchOptions<ResponseType>,
  "retry" | "retryDelay" | "retryStatusCodes" | "timeout"
>;

export type ApiClientHooks = {
  onContextChanged: (newContextToken: string) => void;
  onResponseError: (response: FetchResponse<ResponseType>) => void;
  onSuccessResponse: <T>(response: FetchResponse<T>) => void;
  onDefaultHeaderChanged: <T>(headerName: string, value?: T) => void;
  onRequest: (context: FetchContext) => void;
};

/**
 * Shared-cache responses (`Cache-Control: public`) must not drive session
 * updates. A CDN hit can replay a guest `sw-context-token` from when the entry
 * was stored, which would overwrite the caller's logged-in session.
 */
function isPubliclyCacheableResponse(
  response: Pick<FetchResponse<ResponseType>, "headers">,
): boolean {
  const cacheControl = response.headers.get("cache-control");
  if (!cacheControl) {
    return false;
  }
  return /(?:^|,)\s*public\s*(?:,|$)/i.test(cacheControl);
}

const ANONYMOUS_REQUEST = Symbol("anonymousRequest");
// The client's own token, not one that a single request sets.
const CLIENT_TOKEN_WHEN_SENT = Symbol("clientTokenWhenSent");

// asks the merge itself, so it matches the headers that go out
function hasEmptyContextToken(headers: RequestHeaders | undefined): boolean {
  const merged = mergeRequestHeaders(headers, { "sw-context-token": "token" });
  return !merged["sw-context-token"];
}

export function createAPIClient<
  // TODO: Keep this broad until generated operation types are narrowed.
  OPERATIONS extends Record<string, any> = operations,
  PATHS extends string | number | symbol = keyof OPERATIONS,
>(params: {
  baseURL?: string;
  accessToken?: string;
  contextToken?: string;
  defaultHeaders?: ClientHeaders;
  fetchOptions?: GlobalFetchOptions;
}) {
  // Create a hookable instance
  const apiClientHooks = createHooks<ApiClientHooks>();

  const defaultHeaders = createHeaders(
    {
      "sw-access-key": params.accessToken,
      accept: "application/json",
      "sw-context-token": params.contextToken,
      ...params.defaultHeaders,
    },
    (key, value) => {
      apiClientHooks.callHook("onDefaultHeaderChanged", key, value);
      if (key === "sw-context-token" && value) {
        apiClientHooks.callHook("onContextChanged", value);
      }
    },
  );

  let currentBaseURL = params.baseURL;
  let currentAccessToken = params.accessToken;

  function createFetchClient(baseURL: string | undefined) {
    return ofetch.create({
      baseURL,
      ...params.fetchOptions,
      async onRequest(context) {
        apiClientHooks.callHook("onRequest", context);
      },
      async onResponse(context) {
        apiClientHooks.callHook("onSuccessResponse", context.response);
        // Publicly cacheable Store API responses (cacheableReads / CDN) may
        // carry a stale guest sw-context-token from when the entry was stored.
        // Adopting that token would replace a logged-in session and log the user
        // out. Session-changing routes (login/logout/register/context) respond
        // with Cache-Control: private and still update the token as before.
        if (isPubliclyCacheableResponse(context.response)) {
          return;
        }
        // An anonymous request gets a guest token back. Keep the session.
        if (ANONYMOUS_REQUEST in context.options) {
          return;
        }
        const { [CLIENT_TOKEN_WHEN_SENT]: clientTokenWhenSent } =
          context.options as { [CLIENT_TOKEN_WHEN_SENT]?: string };
        const newContextToken =
          context.response.headers.get("sw-context-token");
        // A late response repeats the token from before a login or logout.
        if (
          newContextToken !== null &&
          newContextToken !== clientTokenWhenSent &&
          newContextToken !== defaultHeaders["sw-context-token"]
        ) {
          defaultHeaders["sw-context-token"] = newContextToken;
        }
      },
      async onResponseError({ response }) {
        apiClientHooks.callHook("onResponseError", response);
        errorInterceptor(response);
      },
    });
  }

  let apiFetch = createFetchClient(currentBaseURL);
  const clientTimeout = params.fetchOptions?.timeout;

  /**
   * Invoke API request based on provided path definition.
   */
  async function invoke<
    INVOKE_PATH extends PATHS,
    OPERATION_NAME extends string = INVOKE_PATH extends `${infer R}`
      ? R extends string
        ? R
        : never
      : never,
    CURRENT_OPERATION extends OPERATIONS[OPERATION_NAME] =
      OPERATION_NAME extends keyof OPERATIONS
        ? OPERATIONS[OPERATION_NAME]
        : never,
  >(
    pathParam: OPERATION_NAME extends keyof OPERATIONS ? OPERATION_NAME : never,
    ...params: SimpleUnionOmit<
      CURRENT_OPERATION,
      "response" | "responseCode"
    > extends
      | {
          body: unknown;
        }
      | {
          query: unknown;
        }
      | {
          header: unknown;
        }
      | {
          pathParams: unknown;
        }
      ? [StoreInvokeParameters<CURRENT_OPERATION>]
      : [StoreInvokeParameters<CURRENT_OPERATION>?]
  ): Promise<RequestReturnType<CURRENT_OPERATION>> {
    const [, method, requestPath] = pathParam.split(" ") as [
      string,
      string,
      string,
    ];

    const currentParams =
      params[0] || ({} as StoreInvokeParameters<CURRENT_OPERATION>);

    const requestPathWithParams = createPathWithParams(
      requestPath,
      currentParams.pathParams,
    );

    const fetchOptions: FetchOptions<"json"> = {
      ...(currentParams.fetchOptions || {}),
    };

    const mergedHeaders = resolveRequestHeaders(
      currentParams.headers,
      defaultHeaders,
      currentParams.body,
    );

    const { "sw-context-token": clientTokenWhenSent } = mergeRequestHeaders(
      undefined,
      defaultHeaders,
    );

    // armed last, so nothing between here and the `finally` can leave the
    // timer running
    const releaseTimeout = mergeSignalWithTimeout(fetchOptions, clientTimeout);

    try {
      const resp = await apiFetch.raw<
        SimpleUnionPick<CURRENT_OPERATION, "response">
      >(requestPathWithParams, {
        ...fetchOptions,
        method,
        body: currentParams.body,
        headers: mergedHeaders as HeadersInit,
        query: currentParams.query,
        ...(clientTokenWhenSent && {
          [CLIENT_TOKEN_WHEN_SENT]: clientTokenWhenSent,
        }),
        ...(hasEmptyContextToken(currentParams.headers) && {
          [ANONYMOUS_REQUEST]: true,
        }),
      });

      return {
        data: resp._data,
        status: resp.status,
      } as RequestReturnType<CURRENT_OPERATION>;
    } finally {
      releaseTimeout();
    }
  }

  return {
    invoke,
    /**
     * Default headers used in every client request (if not overriden in specific request).
     */
    defaultHeaders,
    hook: apiClientHooks.hook,
    /**
     * Update the base configuration for API client
     */
    updateBaseConfig: (config: { baseURL?: string; accessToken?: string }) => {
      let shouldRecreateClient = false;

      if (config.baseURL !== undefined && config.baseURL !== currentBaseURL) {
        currentBaseURL = config.baseURL;
        shouldRecreateClient = true;
      }

      if (
        config.accessToken !== undefined &&
        config.accessToken !== currentAccessToken
      ) {
        currentAccessToken = config.accessToken;
        defaultHeaders["sw-access-key"] = config.accessToken;
      }

      if (shouldRecreateClient) {
        apiFetch = createFetchClient(currentBaseURL);
      }
    },
    /**
     * Get the current base configuration
     */
    getBaseConfig: () => ({
      baseURL: currentBaseURL,
      accessToken: currentAccessToken,
    }),
  };
}
