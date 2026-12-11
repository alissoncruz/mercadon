import { MedusaContainer } from "@medusajs/framework";
import {
  ContainerRegistrationKeys,
  ModuleRegistrationName,
} from "@medusajs/framework/utils";

const provinceCodes = ["PI", "br-pi"];

export default async function entregaPiripiri({
  container,
}: {
  container: MedusaContainer;
}) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER);
  const fulfillment = container.resolve(ModuleRegistrationName.FULFILLMENT);
  const storeCity = process.env.STORE_CITY?.trim() || "Piripiri";

  const zones = await fulfillment.listServiceZones(
    {},
    { relations: ["geo_zones"] }
  );
  const zone = zones.find((item) => item.name === storeCity) ?? zones[0];

  if (!zone) {
    logger.warn("Nenhuma zona de entrega para atualizar.");
    return;
  }

  const existing = new Set(
    (zone.geo_zones ?? []).map(
      (geoZone) =>
        `${geoZone.country_code}|${geoZone.province_code}|${geoZone.city?.toLowerCase()}`
    )
  );

  const missing = provinceCodes
    .filter(
      (provinceCode) =>
        !existing.has(`br|${provinceCode}|${storeCity.toLowerCase()}`)
    )
    .map((provinceCode) => ({
      type: "city" as const,
      country_code: "br",
      province_code: provinceCode,
      city: storeCity,
      service_zone_id: zone.id,
    }));

  if (!missing.length) {
    logger.info("A zona de Piripiri já aceita PI e br-pi.");
    return;
  }

  await fulfillment.createGeoZones(missing);
  logger.info("A zona de Piripiri passou a aceitar PI e br-pi.");
}
