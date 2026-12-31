import { beforeEach, describe, expect, it, vi } from "vitest";
import { computed, ref } from "vue";

import { useSyncWishlist, useUser, useWishlist } from "#imports";
import type { Schemas } from "#shopware";

import { useSetup } from "../_test";

const getMockedUser = (isLoggedIn: boolean, isGuestSession: boolean) =>
  ({
    isLoggedIn: ref(isLoggedIn),
    isGuestSession: ref(isGuestSession),
  }) as ReturnType<typeof useUser>;

const defaultLocalItems = [
  "local-testId-1",
  "local-testId-2",
  "local-testId-3",
  "local-testId-4",
  "local-testId-5",
  "local-testId-6",
  "local-testId-7",
  "local-testId-8",
  "local-testId-9",
  "local-testId-10",
  "local-testId-11",
  "local-testId-12",
  "local-testId-13",
  "local-testId-14",
  "local-testId-15",
  "local-testId-16",
  "local-testId-17",
];
let mockLocalItems: string[] = [...defaultLocalItems];
const clearLocalWishlistSpy = vi.fn().mockResolvedValue(undefined);

vi.mock("../useLocalWishlist/useLocalWishlist.ts", () => ({
  useLocalWishlist() {
    return {
      getWishlistProducts: () => undefined,
      items: {
        get value() {
          return [...mockLocalItems];
        },
      },
      clearWishlist: clearLocalWishlistSpy,
      count: ref(mockLocalItems.length),
    };
  },
}));

vi.mock("../useSyncWishlist/useSyncWishlist.ts");
vi.mock("../useUser/useUser.ts");

beforeEach(() => {
  mockLocalItems = [...defaultLocalItems];
  clearLocalWishlistSpy.mockClear();
});

describe("useWishlist - not logged in user", () => {
  it("should merge wishlist products", () => {
    vi.mocked(useUser).mockReturnValue(getMockedUser(false, true));
    vi.mocked(useSyncWishlist).mockReturnValue({
      getWishlistProducts: () => new Promise<void>((resolve) => resolve()),
      items: computed((): string[] => []),
      addToWishlistSync: () => undefined,
      mergeWishlistProducts: () => undefined,
      removeFromWishlistSync: () => undefined,
      count: computed(() => 17),
      currentPage: computed(() => 2),
      limit: computed(() => 15),
      products: computed((): Schemas["Product"][] => []),
      isLoading: computed(() => false),
    });
    const { vm } = useSetup(() => useWishlist());

    vm.clearWishlist();
    vm.getWishlistProducts({ page: 2, limit: 15 });
    vm.mergeWishlistProducts();

    expect(vm.items.length).toBe(17);
    expect(vm.count).toBe(17);
    expect(Number(vm.totalPagesCount)).toBe(2);
  });

  it("should get wishlist products", async () => {
    vi.mocked(useUser).mockReturnValue(getMockedUser(false, true));
    vi.mocked(useSyncWishlist).mockReturnValue({
      getWishlistProducts: () => new Promise<void>((resolve) => resolve()),
      items: computed((): string[] => ["test1"]),
      addToWishlistSync: () => undefined,
      mergeWishlistProducts: () => undefined,
      removeFromWishlistSync: () => undefined,
      count: computed(() => 15),
      currentPage: computed(() => 2),
      limit: computed(() => 15),
      products: computed((): Schemas["Product"][] => []),
      isLoading: computed(() => false),
    });
    const { vm } = useSetup(() => useWishlist());

    vm.getWishlistProducts();

    expect(vm.items).toEqual([
      "local-testId-1",
      "local-testId-2",
      "local-testId-3",
      "local-testId-4",
      "local-testId-5",
      "local-testId-6",
      "local-testId-7",
      "local-testId-8",
      "local-testId-9",
      "local-testId-10",
      "local-testId-11",
      "local-testId-12",
      "local-testId-13",
      "local-testId-14",
      "local-testId-15",
      "local-testId-16",
      "local-testId-17",
    ]);

    const query = {
      limit: 1,
      page: 2,
    } as Schemas["Criteria"];
    vm.getWishlistProducts(query);

    expect(Number(vm.currentPage)).toBe(2);
  });

  it("should handle query without limit property", async () => {
    vi.mocked(useUser).mockReturnValue(getMockedUser(false, true));
    vi.mocked(useSyncWishlist).mockReturnValue({
      getWishlistProducts: () => new Promise<void>((resolve) => resolve()),
      items: computed((): string[] => []),
      addToWishlistSync: () => undefined,
      mergeWishlistProducts: () => undefined,
      removeFromWishlistSync: () => undefined,
      count: computed(() => 0),
      currentPage: computed(() => 1),
      limit: computed(() => 15),
      products: computed((): Schemas["Product"][] => []),
      isLoading: computed(() => false),
    });
    const { vm } = useSetup(() => useWishlist());

    await vm.getWishlistProducts({ page: 2 });

    expect(Number(vm.totalPagesCount)).toBe(2);
  });

  it("should update limit when query has limit", async () => {
    vi.mocked(useUser).mockReturnValue(getMockedUser(false, true));
    vi.mocked(useSyncWishlist).mockReturnValue({
      getWishlistProducts: () => new Promise<void>((resolve) => resolve()),
      items: computed((): string[] => []),
      addToWishlistSync: () => undefined,
      mergeWishlistProducts: () => undefined,
      removeFromWishlistSync: () => undefined,
      count: computed(() => 0),
      currentPage: computed(() => 1),
      limit: computed(() => 10),
      products: computed((): Schemas["Product"][] => []),
      isLoading: computed(() => false),
    });
    const { vm } = useSetup(() => useWishlist());

    await vm.getWishlistProducts({ limit: 10 });

    expect(Number(vm.totalPagesCount)).toBe(2);
  });
});

describe("useWishlist - logged in user", () => {
  it("should merge wishlist products", async () => {
    const mergeWishlistProductsSyncSpy = vi.fn().mockResolvedValue(undefined);
    const getWishlistProductsSyncSpy = vi.fn().mockResolvedValue(undefined);
    const removeFromWishlistSyncSpy = vi.fn().mockResolvedValue(undefined);
    vi.mocked(useUser).mockReturnValue(getMockedUser(true, false));
    vi.mocked(useSyncWishlist).mockReturnValue({
      getWishlistProducts: getWishlistProductsSyncSpy,
      items: computed((): string[] => {
        return [
          "local-test-1",
          "local-test-2",
          "local-test-3",
          "local-test-4",
          "local-test-5",
          "local-test-6",
          "local-test-7",
          "local-test-8",
          "local-test-9",
          "local-test-10",
          "local-test-11",
          "local-test-12",
          "local-test-13",
          "local-test-14",
          "local-test-15",
        ];
      }),
      addToWishlistSync: () => undefined,
      mergeWishlistProducts: mergeWishlistProductsSyncSpy,
      removeFromWishlistSync: removeFromWishlistSyncSpy,
      count: computed(() => 15),
      currentPage: computed(() => 1),
      limit: computed(() => 15),
      products: computed((): Schemas["Product"][] => []),
      isLoading: computed(() => false),
    });
    const { vm } = useSetup(() => useWishlist());

    vm.clearWishlist();
    vm.getWishlistProducts();
    await vm.mergeWishlistProducts();

    expect(mergeWishlistProductsSyncSpy).toHaveBeenCalledWith([
      "local-testId-1",
      "local-testId-2",
      "local-testId-3",
      "local-testId-4",
      "local-testId-5",
      "local-testId-6",
      "local-testId-7",
      "local-testId-8",
      "local-testId-9",
      "local-testId-10",
      "local-testId-11",
      "local-testId-12",
      "local-testId-13",
      "local-testId-14",
      "local-testId-15",
      "local-testId-16",
      "local-testId-17",
    ]);
    expect(vm.items.length).toBe(15);
    expect(vm.count).toBe(15);
  });

  it("should get wishlist products", () => {
    vi.mocked(useUser).mockReturnValue(getMockedUser(true, false));
    const { vm } = useSetup(() => useWishlist());
    vm.getWishlistProducts();

    expect(vm.items).toEqual([
      "local-test-1",
      "local-test-2",
      "local-test-3",
      "local-test-4",
      "local-test-5",
      "local-test-6",
      "local-test-7",
      "local-test-8",
      "local-test-9",
      "local-test-10",
      "local-test-11",
      "local-test-12",
      "local-test-13",
      "local-test-14",
      "local-test-15",
    ]);
  });

  it("mergeWishlistProducts when local wishlist is empty skips merge", async () => {
    const mergeWishlistProductsSyncSpy = vi.fn().mockResolvedValue(undefined);
    const getWishlistProductsSyncSpy = vi.fn().mockResolvedValue(undefined);
    mockLocalItems = [];
    vi.mocked(useUser).mockReturnValue(getMockedUser(true, false));
    vi.mocked(useSyncWishlist).mockReturnValue({
      getWishlistProducts: getWishlistProductsSyncSpy,
      items: computed((): string[] => []),
      addToWishlistSync: () => undefined,
      mergeWishlistProducts: mergeWishlistProductsSyncSpy,
      removeFromWishlistSync: () => undefined,
      count: computed(() => 0),
      currentPage: computed(() => 1),
      limit: computed(() => 15),
      products: computed((): Schemas["Product"][] => []),
      isLoading: computed(() => false),
    });
    const { vm } = useSetup(() => useWishlist());

    await vm.mergeWishlistProducts();

    expect(mergeWishlistProductsSyncSpy).not.toHaveBeenCalled();
    expect(clearLocalWishlistSpy).not.toHaveBeenCalled();
    expect(getWishlistProductsSyncSpy).toHaveBeenCalled();
  });

  it("mergeWishlistProducts clears only the local wishlist after merging", async () => {
    const mergeWishlistProductsSyncSpy = vi.fn().mockResolvedValue(undefined);
    const getWishlistProductsSyncSpy = vi.fn().mockResolvedValue(undefined);
    const removeFromWishlistSyncSpy = vi.fn().mockResolvedValue(undefined);
    vi.mocked(useUser).mockReturnValue(getMockedUser(true, false));
    vi.mocked(useSyncWishlist).mockReturnValue({
      getWishlistProducts: getWishlistProductsSyncSpy,
      items: computed((): string[] => ["api-test-1", "api-test-2"]),
      addToWishlistSync: () => undefined,
      mergeWishlistProducts: mergeWishlistProductsSyncSpy,
      removeFromWishlistSync: removeFromWishlistSyncSpy,
      count: computed(() => 2),
      currentPage: computed(() => 1),
      limit: computed(() => 15),
      products: computed((): Schemas["Product"][] => []),
      isLoading: computed(() => false),
    });
    const { vm } = useSetup(() => useWishlist());

    await vm.mergeWishlistProducts();

    expect(mergeWishlistProductsSyncSpy).toHaveBeenCalledWith(
      defaultLocalItems,
    );
    expect(removeFromWishlistSyncSpy).not.toHaveBeenCalled();
    expect(clearLocalWishlistSpy).toHaveBeenCalledOnce();
    expect(
      mergeWishlistProductsSyncSpy.mock.invocationCallOrder[0],
    ).toBeLessThan(clearLocalWishlistSpy.mock.invocationCallOrder[0] ?? 0);
    expect(clearLocalWishlistSpy.mock.invocationCallOrder[0]).toBeLessThan(
      getWishlistProductsSyncSpy.mock.invocationCallOrder[0] ?? 0,
    );
  });

  it("clearWishlist removes the products of all pages", async () => {
    const pageSize = 15;
    let serverItems = Array.from({ length: 40 }, (_, i) => `api-test-${i}`);
    const loadedItems = ref<string[]>([]);
    const getWishlistProductsSyncSpy = vi.fn(async () => {
      loadedItems.value = serverItems.slice(0, pageSize);
    });
    const removeFromWishlistSyncSpy = vi.fn(async (id: string) => {
      serverItems = serverItems.filter((item) => item !== id);
    });
    vi.mocked(useUser).mockReturnValue(getMockedUser(true, false));
    vi.mocked(useSyncWishlist).mockReturnValue({
      getWishlistProducts: getWishlistProductsSyncSpy,
      items: computed(() => loadedItems.value),
      addToWishlistSync: () => undefined,
      mergeWishlistProducts: () => undefined,
      removeFromWishlistSync: removeFromWishlistSyncSpy,
      count: computed(() => serverItems.length),
      currentPage: computed(() => 1),
      limit: computed(() => pageSize),
      products: computed((): Schemas["Product"][] => []),
      isLoading: computed(() => false),
    });
    const { vm } = useSetup(() => useWishlist());
    await vm.getWishlistProducts();

    await vm.clearWishlist();

    expect(serverItems).toEqual([]);
    expect(vm.items).toEqual([]);
    expect(removeFromWishlistSyncSpy).toHaveBeenCalledTimes(40);
  });

  it("clearWishlist stops when a removed product is still returned", async () => {
    const removeFromWishlistSyncSpy = vi.fn().mockResolvedValue(undefined);
    vi.mocked(useUser).mockReturnValue(getMockedUser(true, false));
    vi.mocked(useSyncWishlist).mockReturnValue({
      getWishlistProducts: vi.fn().mockResolvedValue(undefined),
      items: computed((): string[] => ["api-test-1", "api-test-2"]),
      addToWishlistSync: () => undefined,
      mergeWishlistProducts: () => undefined,
      removeFromWishlistSync: removeFromWishlistSyncSpy,
      count: computed(() => 2),
      currentPage: computed(() => 1),
      limit: computed(() => 15),
      products: computed((): Schemas["Product"][] => []),
      isLoading: computed(() => false),
    });
    const { vm } = useSetup(() => useWishlist());

    await vm.clearWishlist();

    expect(removeFromWishlistSyncSpy).toHaveBeenCalledTimes(2);
  });
});
