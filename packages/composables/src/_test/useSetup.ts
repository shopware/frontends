import { shallowMount } from "@vue/test-utils";
import type { VueWrapper } from "@vue/test-utils";
import { defu } from "defu";
import { vi } from "vitest";
import { defineComponent, h } from "vue";
import type { ComponentPublicInstance, ShallowUnwrapRef } from "vue";

type Injections = {
  shopware: unknown;
  apiClient: {
    invoke: ReturnType<typeof vi.fn>;
    defaultHeaders?: Record<string, string>;
  };
  swNotifications?: unknown;
};

type SetupInstance<V> = ComponentPublicInstance & ShallowUnwrapRef<V>;

// Vue 3.5.48 types a component instance through `IfAny` from `@vue/shared`, so
// an inferred return type cannot be emitted as a declaration (TS2883).
export function useSetup<V>(
  setup: () => V,
  customMocks?: Partial<Injections>,
): {
  injections: Injections;
  wrapper: VueWrapper;
  vm: SetupInstance<V>;
} {
  const defaultInjections: Injections = {
    shopware: {},
    apiClient: {
      invoke: customMocks?.apiClient?.invoke ?? vi.fn(),
      defaultHeaders: {},
    },
  };

  const component = defineComponent({
    setup,
    render() {
      return h("div", []);
    },
  });

  const injections: Injections = defu(
    defaultInjections,
    customMocks || {},
  ) as Injections;

  const wrapper = shallowMount(component, {
    global: {
      provide: injections,
    },
  });

  return {
    injections,
    wrapper,
    vm: wrapper.vm as SetupInstance<V>,
  };
}
