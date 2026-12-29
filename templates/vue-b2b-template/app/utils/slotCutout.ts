import type { Schemas } from "#shopware";

import { getCutout } from "./cutouts";

export function getSlotCutout(slot?: Schemas["CmsSlot"]) {
  const data = slot?.data as { media?: Schemas["Media"] } | undefined;
  return getCutout(data?.media?.url);
}
