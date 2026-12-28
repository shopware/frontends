import { createAPIClient, createAdminAPIClient } from "@shopware/api-client";
import type { operations as adminOperations } from "@shopware/api-client/admin-api-types";
import type { operations } from "@shopware/api-client/api-types";

// Named so the exported getters can declare their return types. Inferred, the
// types reach into `hookable` (a dependency of @shopware/api-client, not of this
// package), which TypeScript 7.1 rejects as non-portable (TS2883).
export type AdminApiClient = ReturnType<
  typeof createAdminAPIClient<adminOperations>
>;
export type StoreApiClient = ReturnType<typeof createAPIClient<operations>>;

let adminApiClient: AdminApiClient;
let storeApiClient: StoreApiClient;

export function getAdminApiClient(): AdminApiClient {
  if (!adminApiClient) {
    // Support both password and client_credentials grant types
    const credentials: adminOperations["token post /oauth/token"]["body"] =
      process.env.SHOPWARE_ADMIN_CLIENT_SECRET
        ? {
            grant_type: "client_credentials",
            client_id: process.env.SHOPWARE_ADMIN_CLIENT_ID || "",
            client_secret: process.env.SHOPWARE_ADMIN_CLIENT_SECRET,
          }
        : {
            grant_type: "password",
            client_id: "administration",
            scope: "write",
            username: process.env.SHOPWARE_ADMIN_USERNAME || "",
            password: process.env.SHOPWARE_ADMIN_PASSWORD || "",
          };

    adminApiClient = createAdminAPIClient<adminOperations>({
      baseURL: `${process.env.OPENAPI_JSON_URL}/api`,
      credentials,
    });
  }
  return adminApiClient;
}

export function getStoreApiClient(): StoreApiClient {
  if (!storeApiClient) {
    storeApiClient = createAPIClient<operations>({
      baseURL: `${process.env.OPENAPI_JSON_URL}/store-api`,
      accessToken: process.env.OPENAPI_ACCESS_KEY,
    });
  }
  return storeApiClient;
}
