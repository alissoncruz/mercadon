import { MedusaContainer } from "@medusajs/framework";
import { seedPromotionalPrices } from "./initial-data-seed";

export default async function promotionalPrices({
  container,
}: {
  container: MedusaContainer;
}) {
  await seedPromotionalPrices({ container });
}
