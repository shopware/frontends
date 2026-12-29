export function useSizedProducts() {
  const { invokeRead } = useCacheableRead();

  async function loadSizedProducts(
    field: "productNumber" | "id",
    values: string[],
  ) {
    const value = values.join("|");
    const { data } = await invokeRead("readProduct post /product", {
      body: {
        limit: 100,
        filter: [
          {
            type: "multi",
            operator: "or",
            queries: [
              { type: "equalsAny", field, value },
              { type: "equalsAny", field: `parent.${field}`, value },
            ],
          },
        ],
        associations: { options: { associations: { group: {} } } },
        includes: {
          product: [
            "id",
            "parentId",
            "productNumber",
            "name",
            "translated.name",
            "calculatedPrice",
            "calculatedPrices",
            "options",
            "available",
          ],
          calculated_price: ["unitPrice", "quantity"],
          property_group_option: [
            "id",
            "position",
            "name",
            "translated.name",
            "group",
          ],
          property_group: ["id", "name", "translated.name"],
        },
      },
    });
    return toSizedProducts(data.elements ?? []);
  }

  return { loadSizedProducts };
}
