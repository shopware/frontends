import { ApiClientError } from "@shopware/api-client";
import type { operations } from "@shopware/api-client/api-types";
import { encodeForQuery } from "@shopware/api-client/helpers";
import type { FetchResponse } from "ofetch";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ref } from "vue";

import { defaultSession, useSetup } from "../_test";
import { useUser } from "./useUser";

const refreshCartSpy = vi.fn();
vi.mock("../useCart/useCart.ts", async () => {
  return {
    useCart: () => {
      return {
        refreshCart: refreshCartSpy,
      };
    },
  };
});

const refreshSessionContextSpy = vi.fn();
const userFromContextRef = ref();
vi.mock("../useSessionContext/useSessionContext.ts", async () => {
  return {
    useSessionContext: () => {
      return {
        refreshSessionContext: refreshSessionContextSpy,
        userFromContext: userFromContextRef,
      };
    },
  };
});

function forbidden(code: string) {
  return new ApiClientError({
    status: 403,
    _data: { errors: [{ code, status: "403" }] },
  } as unknown as FetchResponse<{ errors: Array<{ code: string }> }>);
}

const REGISTRATION_DATA: Omit<
  operations["register post /account/register"]["body"],
  "storefrontUrl"
> = {
  acceptedDataProtection: true,
  accountType: "private",
  salutationId: "d5e543063dd642b48ef94b02d68e5785",
  firstName: "test",
  lastName: "test",
  email: "test@test.testwwww",
  password: "ZAQ!2wsx",
  billingAddress: {
    street: "asasa",
    zipcode: "12-123",
    city: "sadasdas",
    countryId: "2de9ecc24e7b43d283302abba082b7ce",
    countryStateId: "",
    customerId: "",
    id: "",
    firstName: "test",
    lastName: "test",
  },
};

describe("useUser", () => {
  afterEach(() => {
    vi.clearAllMocks();
    refreshSessionContextSpy.mockReset();
    userFromContextRef.value = undefined;
  });

  it("login function", async () => {
    const { vm, injections } = useSetup(() => useUser());

    await vm.login({ username: "test@test.zzz", password: "test" });

    expect(injections.apiClient.invoke).toHaveBeenCalledWith(
      expect.stringContaining("login"),
      expect.anything(),
    );

    expect(refreshCartSpy).toHaveBeenCalled();
    expect(refreshSessionContextSpy).toHaveBeenCalled();
  });

  it("register function", async () => {
    const { vm, injections } = useSetup(() => useUser());
    const registeredCustomer = { id: "reg-1", email: "test@test.testwwww" };
    injections.apiClient.invoke.mockResolvedValue({ data: registeredCustomer });

    const result = await vm.register(REGISTRATION_DATA);

    expect(injections.apiClient.invoke).toHaveBeenCalledWith(
      expect.stringContaining("register"),
      expect.objectContaining({
        body: {
          ...REGISTRATION_DATA,
          storefrontUrl: "http://localhost:3000", // This is the default value from the useInternationalization
        },
      }),
    );
    expect(result).toEqual(registeredCustomer);
    expect(refreshSessionContextSpy).toHaveBeenCalled();
    expect(refreshCartSpy).toHaveBeenCalled();
  });

  it("register does not resolve before the cart refresh completes", async () => {
    const { vm, injections } = useSetup(() => useUser());
    injections.apiClient.invoke.mockResolvedValue({
      data: { id: "reg-2", email: "test@test.testwwww" },
    });

    let cartRefreshCompleted = false;
    refreshCartSpy.mockImplementationOnce(
      () =>
        new Promise((resolve) =>
          setTimeout(() => {
            cartRefreshCompleted = true;
            resolve(undefined);
          }, 0),
        ),
    );

    await vm.register(REGISTRATION_DATA);

    expect(cartRefreshCompleted).toBe(true);
  });

  it("register function with refresh", async () => {
    const { vm, injections } = useSetup(() => useUser());
    injections.apiClient.invoke.mockResolvedValue({
      data: {
        active: true,
        id: "test123",
        guest: false,
      },
    });

    await vm.register(REGISTRATION_DATA);

    expect(injections.apiClient.invoke).toHaveBeenCalledWith(
      expect.stringContaining("register"),
      expect.objectContaining({
        body: {
          ...REGISTRATION_DATA,
          storefrontUrl: "http://localhost:3000", // This is the default value from the useInternationalization
        },
      }),
    );
    expect(vm.isLoggedIn).toBe(true);
  });

  it("register function with double opt-in option should not automatically log user in", async () => {
    const { vm, injections } = useSetup(() => useUser());
    injections.apiClient.invoke.mockResolvedValue({
      data: {
        active: true,
        doubleOptInRegistration: true,
        id: "test123",
        guest: false,
      },
    });

    await vm.register(REGISTRATION_DATA);

    expect(injections.apiClient.invoke).toHaveBeenCalledWith(
      expect.stringContaining("register"),
      expect.objectContaining({
        body: {
          ...REGISTRATION_DATA,
          storefrontUrl: "http://localhost:3000", // This is the default value from the useInternationalization
        },
      }),
    );
    expect(vm.isLoggedIn).toBe(false);
  });

  it("logout", async () => {
    const { vm, injections } = useSetup(() => useUser());
    const logoutResponse = { data: { redirectUrl: "/" } };
    injections.apiClient.invoke.mockResolvedValue(logoutResponse);

    const result = await vm.logout();

    expect(injections.apiClient.invoke).toHaveBeenCalledWith(
      expect.stringContaining("logoutCustomer"),
    );
    expect(refreshSessionContextSpy).toHaveBeenCalled();
    expect(refreshCartSpy).toHaveBeenCalled();
    expect(result).toEqual(logoutResponse.data);
  });

  it("logout rejects when the session context cannot be verified", async () => {
    const { vm, injections } = useSetup(() => useUser());
    const error = new Error("context refresh failed");
    injections.apiClient.invoke.mockResolvedValue({
      data: { redirectUrl: "/" },
    });
    refreshSessionContextSpy.mockRejectedValue(error);

    await expect(vm.logout()).rejects.toThrow(error);

    expect(injections.apiClient.invoke).toHaveBeenCalledWith(
      expect.stringContaining("logoutCustomer"),
    );
    expect(refreshCartSpy).not.toHaveBeenCalled();
  });

  it("refreshUser", async () => {
    const { vm, injections } = useSetup(() => useUser());
    const customerData = { id: "cust-1", email: "test@test.com" };
    injections.apiClient.invoke.mockResolvedValue({ data: customerData });

    const result = await vm.refreshUser();

    expect(injections.apiClient.invoke).toHaveBeenCalledWith(
      expect.stringContaining("readCustomer"),
      expect.anything(),
    );
    expect(result).toEqual(customerData);
  });

  it.each([
    "FRAMEWORK__ROUTING_CUSTOMER_NOT_LOGGED_IN",
    "CHECKOUT__CUSTOMER_NOT_LOGGED_IN",
  ])("refreshUser - %s clears user and refreshes the context", async (code) => {
    const { vm } = useSetup(() => useUser(), {
      apiClient: { invoke: vi.fn().mockRejectedValue(forbidden(code)) },
    });
    userFromContextRef.value = { id: "existing", active: true, guest: false };
    refreshSessionContextSpy.mockImplementation(async () => {
      userFromContextRef.value = null;
    });

    await expect(vm.refreshUser()).rejects.toThrow(ApiClientError);
    expect(refreshSessionContextSpy).toHaveBeenCalledTimes(1);
    expect(vm.user).toBeUndefined();
  });

  it("refreshUser - a logged-out error is rethrown when the context refresh fails", async () => {
    const error = forbidden("FRAMEWORK__ROUTING_CUSTOMER_NOT_LOGGED_IN");
    const { vm } = useSetup(() => useUser(), {
      apiClient: { invoke: vi.fn().mockRejectedValue(error) },
    });
    userFromContextRef.value = { id: "existing", active: true, guest: false };
    refreshSessionContextSpy.mockRejectedValue(new Error("context failed"));

    await expect(vm.refreshUser()).rejects.toBe(error);
    expect(vm.user).toBeUndefined();
  });

  it.each([
    [
      "a route denied to B2B employees",
      forbidden("B2B__BUSINESS_PARTNER_NOT_LOGGED_IN"),
    ],
    [
      "a server error without a body",
      new ApiClientError({ status: 500 } as unknown as FetchResponse<{
        errors: Array<{ code: string }>;
      }>),
    ],
    ["a network error", new Error("fetch failed")],
  ])("refreshUser - %s keeps user", async (_, error) => {
    const { vm } = useSetup(() => useUser(), {
      apiClient: { invoke: vi.fn().mockRejectedValue(error) },
    });
    const existingUser = { id: "existing", active: true, guest: false };
    userFromContextRef.value = existingUser;

    await expect(vm.refreshUser()).rejects.toBe(error);
    expect(vm.user).toEqual(existingUser);
    expect(vm.isLoggedIn).toBe(true);
    expect(refreshSessionContextSpy).not.toHaveBeenCalled();
  });

  it("loadCountry", async () => {
    const countryId = "2de9ecc24e7b43d283302abba082b7ce";
    const { vm, injections } = useSetup(() => useUser());
    injections.apiClient.invoke.mockResolvedValue({ data: {} });
    await vm.loadCountry(countryId);

    expect(injections.apiClient.invoke).toHaveBeenCalledWith(
      expect.stringContaining("readCountry post"),
      expect.objectContaining({
        body: {
          filter: [
            {
              field: "id",
              type: "equals",
              value: countryId,
            },
          ],
        },
      }),
    );

    injections.apiClient.invoke.mockResolvedValue({
      data: {
        elements: [
          {
            name: "Poland",
            id: "2de9ecc24e",
          },
        ],
      },
    });
    await vm.loadCountry(countryId);
    expect(vm.country).toEqual({ name: "Poland", id: "2de9ecc24e" });
  });

  it("updatePersonalInfo - business", async () => {
    const { vm, injections } = useSetup(() => useUser());
    injections.apiClient.invoke.mockResolvedValue({ data: {} });

    await vm.updatePersonalInfo({
      firstName: "test",
      lastName: "test",
      salutationId: "d5e543063dd642b48ef94b02d68e5785",
      title: "",
      accountType: "business",
      company: "test",
      vatIds: ["1234567890"],
    });

    expect(injections.apiClient.invoke).toHaveBeenCalledWith(
      expect.stringContaining("changeProfile"),
      expect.objectContaining({
        body: {
          firstName: "test",
          lastName: "test",
          salutationId: "d5e543063dd642b48ef94b02d68e5785",
          title: "",
          accountType: "business",
          company: "test",
          vatIds: ["1234567890"],
        },
      }),
    );

    await vm.updatePersonalInfo({
      firstName: "test",
      lastName: "test",
      salutationId: "d5e543063dd642b48ef94b02d68e5785",
      title: "",
      accountType: "business",
      company: "test",
      vatIds: "1234567890" as unknown as [string, ...string[]],
    });

    expect(injections.apiClient.invoke).toHaveBeenCalledWith(
      expect.stringContaining("changeProfile"),
      expect.objectContaining({
        body: {
          firstName: "test",
          lastName: "test",
          salutationId: "d5e543063dd642b48ef94b02d68e5785",
          title: "",
          accountType: "business",
          company: "test",
          vatIds: ["1234567890"],
        },
      }),
    );
  });

  it("updatePersonalInfo - private", async () => {
    const { vm, injections } = useSetup(() => useUser());
    injections.apiClient.invoke.mockResolvedValue({ data: {} });
    await vm.updatePersonalInfo({
      firstName: "test",
      lastName: "test",
      salutationId: "d5e543063dd642b48ef94b02d68e5785",
      title: "",
      accountType: "private",
    });

    expect(injections.apiClient.invoke).toHaveBeenCalledWith(
      expect.stringContaining("changeProfile"),
      expect.objectContaining({
        body: {
          firstName: "test",
          lastName: "test",
          salutationId: "d5e543063dd642b48ef94b02d68e5785",
          title: "",
          accountType: "private",
        },
      }),
    );
  });

  it("updateEmail", () => {
    const { vm, injections } = useSetup(() => useUser());
    injections.apiClient.invoke.mockResolvedValue({ data: {} });
    vm.updateEmail({
      email: "test@test.test",
      emailConfirmation: "test@test.test",
      password: "test",
    });

    expect(injections.apiClient.invoke).toHaveBeenCalledWith(
      expect.stringContaining("changeEmail"),
      expect.objectContaining({
        body: {
          email: "test@test.test",
          emailConfirmation: "test@test.test",
          password: "test",
        },
      }),
    );
  });

  it("setDefaultPaymentMethod", async () => {
    const { vm, injections } = useSetup(() => useUser());
    injections.apiClient.invoke.mockResolvedValue({ data: {} });
    vm.setDefaultPaymentMethod("test");

    expect(injections.apiClient.invoke).toHaveBeenCalledWith(
      expect.stringContaining("changePaymentMethod"),
      expect.objectContaining({
        pathParams: {
          paymentMethodId: "test",
        },
      }),
    );
  });

  it("loadSalutation", async () => {
    const { vm, injections } = useSetup(() => useUser());
    const salutationData = { elements: [{ id: "test", name: "test" }] };
    injections.apiClient.invoke.mockResolvedValue({
      data: salutationData,
    });

    const result = await vm.loadSalutation("test");

    expect(injections.apiClient.invoke).toHaveBeenCalledWith(
      expect.stringContaining("readSalutation post"),
      expect.objectContaining({
        body: {
          filter: [
            {
              field: "id",
              type: "equals",
              value: "test",
            },
          ],
        },
      }),
    );
    expect(vm.salutation).toEqual({ id: "test", name: "test" });
    expect(result).toEqual(salutationData);
  });

  it("loadCountry / loadSalutation use GET variants when cacheableReads is enabled", async () => {
    const { vm, injections } = useSetup(() => useUser(), {
      shopware: { cacheableReads: true },
    });
    injections.apiClient.invoke.mockResolvedValue({ data: {} });

    await vm.loadCountry("country-id");
    expect(injections.apiClient.invoke).toHaveBeenCalledWith(
      "readCountryGet get /country",
      {
        headers: { "sw-context-token": "" },
        query: {
          _criteria: encodeForQuery({
            filter: [{ field: "id", type: "equals", value: "country-id" }],
          }),
        },
      },
    );

    await vm.loadSalutation("salutation-id");
    expect(injections.apiClient.invoke).toHaveBeenCalledWith(
      "readSalutationGet get /salutation",
      {
        headers: { "sw-context-token": "" },
        query: {
          _criteria: encodeForQuery({
            filter: [{ field: "id", type: "equals", value: "salutation-id" }],
          }),
        },
      },
    );
  });

  it("loadCountry keeps POST for a logged-in session when cacheableReads is enabled", async () => {
    const { vm, injections } = useSetup(() => useUser(), {
      shopware: { cacheableReads: true },
      swSessionContext: ref(defaultSession({ customer: { id: "customer" } })),
    } as Parameters<typeof useSetup>[1]);
    injections.apiClient.invoke.mockResolvedValue({ data: {} });

    await vm.loadCountry("country-id");
    expect(injections.apiClient.invoke).toHaveBeenCalledWith(
      "readCountry post /country",
      {
        body: {
          filter: [{ field: "id", type: "equals", value: "country-id" }],
        },
      },
    );
  });

  it("loadSalutation with empty elements sets salutation to null", async () => {
    const { vm, injections } = useSetup(() => useUser());
    injections.apiClient.invoke.mockResolvedValue({
      data: { elements: [] },
    });

    await vm.loadSalutation("non-existent");

    expect(vm.salutation).toBeNull();
  });

  it("userDefaultPaymentMethod - should fallback to legacy defaultPaymentMethod when lastPaymentMethod is not available", () => {
    const { vm } = useSetup(() => useUser());

    // Mock the sessionContext to return a user with only legacy defaultPaymentMethod
    const mockUser = {
      // No lastPaymentMethod property (undefined)
      defaultPaymentMethod: {
        translated: { name: "Legacy Payment Method" },
      },
    };

    // Set the userFromContext ref that the composable uses
    userFromContextRef.value = mockUser;

    expect(vm.userDefaultPaymentMethod).toEqual({
      name: "Legacy Payment Method",
    });

    // Clean up
    userFromContextRef.value = undefined;
  });

  it("isLoggedIn - false when user has id but active is false", () => {
    const { vm } = useSetup(() => useUser());
    userFromContextRef.value = {
      id: "user-1",
      active: false,
      guest: false,
    };

    expect(vm.isLoggedIn).toBe(false);

    userFromContextRef.value = undefined;
  });

  it("userDefaultPaymentMethod - should return null when no payment methods are available", () => {
    const { vm } = useSetup(() => useUser());

    // Mock user with no payment methods at all
    const mockUser = {
      // No lastPaymentMethod and no defaultPaymentMethod
    };

    userFromContextRef.value = mockUser;

    expect(vm.userDefaultPaymentMethod).toBeNull();

    // Clean up
    userFromContextRef.value = undefined;
  });

  it("register function with inactive user", async () => {
    const { vm, injections } = useSetup(() => useUser());
    injections.apiClient.invoke.mockResolvedValue({
      data: { active: false, id: "inactive-1" },
    });
    const result = await vm.register(REGISTRATION_DATA);
    expect(result).toEqual({ active: false, id: "inactive-1" });
    expect(vm.isLoggedIn).toBe(false);
  });

  it("loadCountry with empty elements", async () => {
    const { vm, injections } = useSetup(() => useUser());
    injections.apiClient.invoke.mockResolvedValue({
      data: { elements: [] },
    });
    await vm.loadCountry("non-existent");
    expect(vm.country).toBeNull();
  });

  it("isCustomerSession and isGuestSession", () => {
    const { vm } = useSetup(() => useUser());
    userFromContextRef.value = { id: "cust-1", active: true, guest: false };
    expect(vm.isCustomerSession).toBe(true);
    expect(vm.isGuestSession).toBe(false);

    userFromContextRef.value = { id: "guest-1", active: true, guest: true };
    expect(vm.isCustomerSession).toBe(false);
    expect(vm.isGuestSession).toBe(true);
  });

  it("userDefaultBillingAddress and userDefaultShippingAddress", () => {
    const { vm } = useSetup(() => useUser());

    expect(vm.userDefaultBillingAddress).toBeNull();
    expect(vm.userDefaultShippingAddress).toBeNull();

    userFromContextRef.value = {
      id: "cust-1",
      defaultBillingAddress: { city: "Berlin" },
      defaultShippingAddress: { city: "Munich" },
    };
    expect(vm.userDefaultBillingAddress).toStrictEqual({ city: "Berlin" });
    expect(vm.userDefaultShippingAddress).toStrictEqual({ city: "Munich" });
  });

  it("defaultBillingAddressId and defaultShippingAddressId", () => {
    const { vm } = useSetup(() => useUser());

    expect(vm.defaultBillingAddressId).toBeNull();
    expect(vm.defaultShippingAddressId).toBeNull();

    userFromContextRef.value = {
      id: "cust-1",
      defaultBillingAddressId: "billing-1",
      defaultShippingAddressId: "shipping-1",
    };
    expect(vm.defaultBillingAddressId).toBe("billing-1");
    expect(vm.defaultShippingAddressId).toBe("shipping-1");
  });

  it("userDefaultPaymentMethod - should fallback when lastPaymentMethod.translated is falsy", () => {
    const { vm } = useSetup(() => useUser());

    // Mock user with falsy lastPaymentMethod.translated but valid defaultPaymentMethod
    const mockUser = {
      lastPaymentMethod: {
        translated: null, // falsy translated
      },
      defaultPaymentMethod: {
        translated: { name: "Fallback Payment Method" },
      },
    };

    userFromContextRef.value = mockUser;

    expect(vm.userDefaultPaymentMethod).toEqual({
      name: "Fallback Payment Method",
    });

    // Clean up
    userFromContextRef.value = undefined;
  });
});
