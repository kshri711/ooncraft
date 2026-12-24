import { ExecArgs } from "@medusajs/framework/types";
import { ContainerRegistrationKeys } from "@medusajs/framework/utils";
import {
  createRegionsWorkflow,
  updateStoresWorkflow,
} from "@medusajs/medusa/core-flows";

/**
 * Production setup: makes the store sell in India (INR).
 * - adds INR to the store's supported currencies (keeps the existing default)
 * - creates the "India" region (country: in, payment: manual/system default)
 *
 * Idempotent. Run from apps/backend:
 *   npx medusa exec ./src/scripts/seed-india-region.ts
 */
export default async function seedIndiaRegion({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER);
  const query = container.resolve(ContainerRegistrationKeys.QUERY);

  // ---- store currencies
  const {
    data: [store],
  } = await query.graph({
    entity: "store",
    fields: ["id", "supported_currencies.currency_code", "supported_currencies.is_default"],
  });
  const currencies = store.supported_currencies ?? [];
  if (!currencies.some((c: any) => c.currency_code === "inr")) {
    await updateStoresWorkflow(container).run({
      input: {
        selector: { id: store.id },
        update: {
          supported_currencies: [
            ...currencies.map((c: any) => ({
              currency_code: c.currency_code,
              is_default: c.is_default,
            })),
            { currency_code: "inr", is_default: false },
          ],
        },
      },
    });
    logger.info("Added INR to the store's supported currencies");
  } else {
    logger.info("INR already supported");
  }

  // ---- region
  const { data: regions } = await query.graph({
    entity: "region",
    fields: ["id", "name", "countries.iso_2"],
  });
  const hasIndia = regions.some(
    (r: any) => r.name === "India" || (r.countries ?? []).some((c: any) => c.iso_2 === "in")
  );
  if (hasIndia) {
    logger.info("India region already exists");
  } else {
    await createRegionsWorkflow(container).run({
      input: {
        regions: [
          {
            name: "India",
            currency_code: "inr",
            countries: ["in"],
            payment_providers: ["pp_system_default"],
          },
        ],
      },
    });
    logger.info("Created India region (INR)");
  }
}
