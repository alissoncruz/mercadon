import { MedusaContainer } from "@medusajs/framework";
import { seedProductImages } from "./initial-data-seed";

export default async function productImages({
  container,
}: {
  container: MedusaContainer;
}) {
  await seedProductImages({ container });
}
