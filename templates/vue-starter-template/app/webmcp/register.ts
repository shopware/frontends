import { ApiClientError } from "@shopware/api-client";
import type { ApiError } from "@shopware/api-client";
import { watch } from "vue";
import type { Ref } from "vue";

export type WebMcpToolInput = Record<string, unknown>;

/**
 * `stop` fires when the shopper leaves, the caller cancels or the time runs out.
 * `madeAt` is when the agent made the call (`performance.now()`). The call may
 * wait behind others before the handler runs.
 */
export type WebMcpToolHandler = (
  input: WebMcpToolInput,
  stop: AbortSignal,
  madeAt: number,
) => Promise<unknown>;
type WebMcpToolHandlers = Record<string, WebMcpToolHandler>;

export type WebMcpTool = {
  name: string;
  title: string;
  description: string;
  inputSchema?: Record<string, unknown>;
  outputSchema?: Record<string, unknown>;
  annotations?: { readOnlyHint?: boolean; untrustedContentHint?: boolean };
};

type ModelContext = {
  registerTool(
    tool: WebMcpTool & {
      execute(
        input: WebMcpToolInput,
        call?: { signal?: AbortSignal },
      ): Promise<unknown>;
    },
    options: { signal: AbortSignal },
  ): Promise<void>;
};

const LEFT_PAGE =
  "The shopper left this page, so the tool stopped. Nothing was changed.";
const CANCELLED =
  "The call was cancelled, so the tool stopped. Nothing was changed.";
const WAITING =
  "An earlier call is still running, so this one did not run. Try again in a minute.";
const NOT_READY =
  "The page is still loading, so the tool did not run. Try again in a few seconds.";
const NOT_SET_UP =
  "The tools are not set up on this page, so the tool did not run.";
const TOO_SLOW =
  "The shop did not answer in time. The call may still finish, so check the result before you try again.";
const NO_ANSWER = "The shop did not answer. Wait a minute, then try again.";
const SHOP_ERROR = "The shop has a problem right now. Try again later.";
const STOPPED = Symbol("stopped");

/**
 * Keeps the tools registered while `active` is true. Call it from a client plugin,
 * so agents see the tools before the page hydrates. Returns the function that
 * hands over the handlers; it returns its own undo.
 * VueUse's `useWebMCP` and Nuxt 4.7's `experimental.webmcp` are not used: both
 * wrap answers in MCP content blocks, and Chrome passes those to the agent as
 * JSON inside JSON. Nuxt also drops `title` and `outputSchema`.
 */
export function registerWebMcpTools(
  tools: readonly WebMcpTool[],
  active: Ref<boolean>,
  {
    timeout = 30_000,
    mounted,
    grace = 5_000,
  }: { timeout?: number; mounted?: Promise<unknown>; grace?: number } = {},
) {
  const { modelContext } = document as Document & {
    modelContext?: ModelContext;
  };
  let handlers: WebMcpToolHandlers | undefined;
  let wake: (() => void) | undefined;

  // The handlers come soon after the app mounts, or after a layout change. A call
  // still waiting `grace` later is on a page that renders no <WebMcpTools />.
  let unserved = false;
  let graceTimer: ReturnType<typeof setTimeout> | undefined;
  function expectHandlers() {
    unserved = false;
    clearTimeout(graceTimer);
    graceTimer = setTimeout(() => {
      unserved = !handlers;
      wake?.();
    }, grace);
  }
  mounted?.then(expectHandlers);

  function serve(next: WebMcpToolHandlers) {
    handlers = next;
    wake?.();
    return () => {
      if (handlers !== next) return;
      handlers = undefined;
      expectHandlers();
    };
  }

  const served = () =>
    new Promise<void>((resolve) => {
      if (handlers || unserved) resolve();
      else wake = resolve;
    });
  let queue: Promise<unknown> = Promise.resolve();

  // The tools are listed by route, the handlers come from a component.
  let warned = false;
  const notReady = () => {
    if (!warned) {
      warned = true;
      console.warn(
        "[WebMCP] No tool handlers. Is <WebMcpTools /> on this page?",
      );
    }
    return unserved ? NOT_SET_UP : NOT_READY;
  };

  watch(
    active,
    (isActive, wasActive, onCleanup) => {
      if (!isActive || !modelContext) return;
      // Back from cart or checkout: the new page brings its handlers.
      if (wasActive === false && !handlers) expectHandlers();
      const page = new AbortController();
      onCleanup(() => page.abort());

      const registered = tools.map((tool) =>
        modelContext.registerTool(
          {
            ...tool,
            execute(input, call) {
              const madeAt = performance.now();
              const caller = call?.signal;
              const deadline = AbortSignal.timeout(timeout);
              const stop = AbortSignal.any([
                page.signal,
                deadline,
                ...(caller ? [caller] : []),
              ]);
              const reason = () => {
                if (page.signal.aborted) return LEFT_PAGE;
                if (caller?.aborted) return CANCELLED;
                return handlers ? WAITING : notReady();
              };
              let running = false;

              const work = queue.then(async () => {
                if ((await unless(stop, served())) === STOPPED) {
                  return { error: reason() };
                }
                const handler = handlers?.[tool.name];
                if (!handler) return { error: notReady() };
                running = true;
                // The browser drops the reason of a rejected tool, so errors go back as data.
                try {
                  return await handler(input, stop, madeAt);
                } catch (error) {
                  if (!stop.aborted) return { error: toMessage(error) };
                  return { error: deadline.aborted ? TOO_SLOW : reason() };
                }
              });
              // The next call waits for this handler, also after its answer went out,
              // but a request that hangs must not block the tools for good.
              // Neither must a call that failed: `done` also takes its rejection.
              const done = (result: unknown) => {
                if (result !== STOPPED) return;
                console.warn(
                  `[WebMCP] ${tool.name} still runs, the next call starts.`,
                );
              };
              queue = unless(AbortSignal.timeout(2 * timeout), work).then(
                done,
                done,
              );

              return unless(deadline, work).then((answer) => {
                if (answer !== STOPPED) return answer;
                return { error: running ? TOO_SLOW : reason() };
              });
            },
          },
          { signal: page.signal },
        ),
      );
      // All tools or none, so an agent never sees half a shop.
      Promise.all(registered).catch((error) => {
        if (page.signal.aborted) return;
        console.error("[WebMCP] The tools were not registered:", error);
        page.abort();
      });
    },
    { immediate: true },
  );

  return serve;
}

export type ServeWebMcpTools = ReturnType<typeof registerWebMcpTools>;

/**
 * Only the default layout renders `<WebMcpTools />`, which serves the tools.
 * Cart and checkout use their own layout, and an error page has none.
 */
export function toolsActive(layout: unknown, error: unknown) {
  return !error && (layout ?? "default") === "default";
}

/** Resolves with STOPPED when the signal fires before the promise settles. */
function unless<T>(signal: AbortSignal, promise: Promise<T>) {
  const stopped = new Promise<typeof STOPPED>((resolve) => {
    if (signal.aborted) return resolve(STOPPED);
    signal.addEventListener("abort", () => resolve(STOPPED), { once: true });
  });
  return Promise.race([stopped, promise]);
}

function toMessage(error: unknown) {
  if (error instanceof ApiClientError) {
    // Shopware's cart lock message contains the shopper's context token.
    if (error.status === 409) return "The cart is busy. Try again.";
    if (error.status === 429) return NO_ANSWER;
    if (error.status >= 500) return SHOP_ERROR;
    const details = error.details.errors
      ?.map(({ detail, title }: ApiError) => detail ?? title)
      .join(" ");
    return (details || error.message).slice(0, 300);
  }
  // A rate-limited request has no CORS headers, so it fails without a response.
  if (error instanceof Error && error.name === "FetchError") return NO_ANSWER;
  return error instanceof Error ? error.message : String(error);
}
