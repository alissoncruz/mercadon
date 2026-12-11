import { MedusaContainer } from "@medusajs/framework";
import { DEFAULT_REGION_STORE_POLICIES } from "../lib/region-store-policies";
import {
  ContainerRegistrationKeys,
  ModuleRegistrationName,
  Modules,
  ProductStatus,
} from "@medusajs/framework/utils";
import {
  createApiKeysWorkflow,
  createCollectionsWorkflow,
  createPriceListsWorkflow,
  updateProductsWorkflow,
  createInventoryLevelsWorkflow,
  createProductsWorkflow,
  createRegionsWorkflow,
  createSalesChannelsWorkflow,
  createShippingOptionsWorkflow,
  createShippingProfilesWorkflow,
  createStockLocationsWorkflow,
  createStoresWorkflow,
  createTaxRegionsWorkflow,
  linkSalesChannelsToApiKeyWorkflow,
  linkSalesChannelsToStockLocationWorkflow,
} from "@medusajs/medusa/core-flows";

export default async function initial_data_seed({
  container,
}: {
  container: MedusaContainer;
}) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER);
  const link = container.resolve(ContainerRegistrationKeys.LINK);
  const query = container.resolve(ContainerRegistrationKeys.QUERY);
  const fulfillmentModuleService = container.resolve(
    ModuleRegistrationName.FULFILLMENT
  );

  const storeCity = process.env.STORE_CITY?.trim();
  const storeProvince = process.env.STORE_PROVINCE?.trim();
  if (!storeCity || !storeProvince) {
    throw new Error(
      "Defina STORE_CITY e STORE_PROVINCE (código ISO, por exemplo br-sp) antes de semear a loja."
    );
  }

  const countries = ["br"];

  logger.info("Seeding store data...");
  const {
    result: [defaultSalesChannel],
  } = await createSalesChannelsWorkflow(container).run({
    input: {
      salesChannelsData: [
        {
          name: "Default Sales Channel",
          description: "Created by Medusa",
        },
      ],
    },
  });

  const {
    result: [publishableApiKey],
  } = await createApiKeysWorkflow(container).run({
    input: {
      api_keys: [
        {
          title: "Default Publishable API Key",
          type: "publishable",
          created_by: "",
        },
      ],
    },
  });

  await linkSalesChannelsToApiKeyWorkflow(container).run({
    input: {
      id: publishableApiKey.id,
      add: [defaultSalesChannel.id],
    },
  });

  const {
    result: [store],
  } = await createStoresWorkflow(container).run({
    input: {
      stores: [
        {
          name: "MercadON",
          supported_currencies: [
            {
              currency_code: "brl",
              is_default: true,
            },
          ],
          default_sales_channel_id: defaultSalesChannel.id,
        },
      ],
    },
  });

  logger.info("Seeding region data...");
  const { result: regionResult } = await createRegionsWorkflow(container).run({
    input: {
      regions: [
        {
          name: "Brasil",
          currency_code: "brl",
          countries,
          payment_providers: ["pp_system_default"],
          metadata: DEFAULT_REGION_STORE_POLICIES,
        },
      ],
    },
  });
  const region = regionResult[0];
  logger.info("Finished seeding regions.");

  logger.info("Seeding tax regions...");
  await createTaxRegionsWorkflow(container).run({
    input: countries.map((country_code) => ({
      country_code,
      provider_id: "tp_system",
    })),
  });
  logger.info("Finished seeding tax regions.");

  logger.info("Seeding stock location data...");
  const { result: stockLocationResult } = await createStockLocationsWorkflow(
    container
  ).run({
    input: {
      locations: [
        {
          name: "Loja",
          address: {
            city: storeCity,
            country_code: "br",
            province: storeProvince,
            address_1: "",
          },
        },
      ],
    },
  });
  const stockLocation = stockLocationResult[0];

  await link.create({
    [Modules.STOCK_LOCATION]: {
      stock_location_id: stockLocation.id,
    },
    [Modules.FULFILLMENT]: {
      fulfillment_provider_id: "manual_manual",
    },
  });

  logger.info("Seeding fulfillment data...");
  // This is created by a migration script in core.
  const { data: shippingProfileResult } = await query.graph({
    entity: "shipping_profile",
    fields: ["id"],
  });
  const shippingProfile = shippingProfileResult[0];

  const fulfillmentSet = await fulfillmentModuleService.createFulfillmentSets({
    name: "Entrega da loja",
    type: "shipping",
    service_zones: [
      {
        name: storeCity,
        geo_zones: [storeProvince, "PI"].filter(
          (provinceCode, index, codes) =>
            provinceCode && codes.indexOf(provinceCode) === index
        ).map((provinceCode) => ({
          type: "city" as const,
          country_code: "br",
          province_code: provinceCode,
          city: storeCity,
        })),
      },
    ],
  });

  await link.create({
    [Modules.STOCK_LOCATION]: {
      stock_location_id: stockLocation.id,
    },
    [Modules.FULFILLMENT]: {
      fulfillment_set_id: fulfillmentSet.id,
    },
  });

  await createShippingOptionsWorkflow(container).run({
    input: [
      {
        name: "Entrega",
        price_type: "flat",
        provider_id: "manual_manual",
        service_zone_id: fulfillmentSet.service_zones[0].id,
        shipping_profile_id: shippingProfile.id,
        type: {
          label: "Entrega",
          description: "Entrega na cidade da loja.",
          code: "entrega",
        },
        prices: [
          {
            currency_code: "brl",
            amount: 12,
          },
          {
            region_id: region.id,
            amount: 12,
          },
        ],
        rules: [
          {
            attribute: "enabled_in_store",
            value: "true",
            operator: "eq",
          },
          {
            attribute: "is_return",
            value: "false",
            operator: "eq",
          },
        ],
      },
    ],
  });
  logger.info("Finished seeding fulfillment data.");

  await linkSalesChannelsToStockLocationWorkflow(container).run({
    input: {
      id: stockLocation.id,
      add: [defaultSalesChannel.id],
    },
  });
  logger.info("Finished seeding stock location data.");

  logger.info("Seeding product data...");

  const { result: collectionResult } = await createCollectionsWorkflow(
    container
  ).run({
    input: {
      collections: [
        { title: "Casa", handle: "casa" },
        { title: "Limpeza", handle: "limpeza" },
        { title: "Higiene", handle: "higiene" },
        { title: "Alimentícios", handle: "alimenticios" },
      ],
    },
  });
  const collectionId = (handle: string) =>
    collectionResult.find((collection) => collection.handle === handle)!.id;

  const catalogProducts = [
    {
      title: "Pano de prato",
      handle: "pano-de-prato",
      description: "Pano de prato de algodão para a cozinha.",
      collection: "casa",
      sku: "CASA-PANO",
      amount: 18,
    },
    {
      title: "Detergente",
      handle: "detergente",
      description: "Detergente líquido para louças.",
      collection: "limpeza",
      sku: "LIMP-DET",
      amount: 9,
    },
    {
      title: "Sabonete",
      handle: "sabonete",
      description: "Sabonete em barra para uso diário.",
      collection: "higiene",
      sku: "HIG-SAB",
      amount: 6,
    },
    {
      title: "Arroz",
      handle: "arroz",
      description: "Arroz branco tipo 1, pacote de 1 kg.",
      collection: "alimenticios",
      sku: "ALI-ARROZ",
      amount: 8,
    },
  ];

  await createProductsWorkflow(container).run({
    input: {
      products: catalogProducts.map((product) => ({
        title: product.title,
        handle: product.handle,
        description: product.description,
        collection_id: collectionId(product.collection),
        status: ProductStatus.PUBLISHED,
        shipping_profile_id: shippingProfile.id,
        options: [{ title: "Unidade", values: ["Única"] }],
        variants: [
          {
            title: "Única",
            sku: product.sku,
            options: { Unidade: "Única" },
            prices: [{ amount: product.amount, currency_code: "brl" }],
          },
        ],
        sales_channels: [{ id: defaultSalesChannel.id }],
      })),
    },
  });

  logger.info("Finished seeding product data.");
  await seedPromotionalPrices({ container });
  await seedProductImages({ container });

  logger.info("Seeding inventory levels.");

  const { data: inventoryItems } = await query.graph({
    entity: "inventory_item",
    fields: ["id"],
  });

  await createInventoryLevelsWorkflow(container).run({
    input: {
      inventory_levels: inventoryItems.map((item) => ({
        location_id: stockLocation.id,
        stocked_quantity: 1000000,
        inventory_item_id: item.id,
      })),
    },
  });

  logger.info("Finished seeding inventory levels data.");
}

const promotionalPrices = [
  { sku: "CASA-PANO", amount: 12 },
  { sku: "LIMP-DET", amount: 6 },
  { sku: "HIG-SAB", amount: 4 },
  { sku: "ALI-ARROZ", amount: 5 },
];

export async function seedPromotionalPrices({
  container,
}: {
  container: MedusaContainer;
}) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER);
  const query = container.resolve(ContainerRegistrationKeys.QUERY);
  const title = "Promoções";

  const { data: existing } = await query.graph({
    entity: "price_list",
    fields: ["id"],
    filters: { title },
  });

  if (existing.length) {
    logger.info("Promotional prices already exist.");
    return;
  }

  const { data: variants } = await query.graph({
    entity: "product_variant",
    fields: ["id", "sku"],
    filters: {
      sku: promotionalPrices.map((price) => price.sku),
    },
  });

  const prices = promotionalPrices.map((price) => {
    const variant = variants.find((item) => item.sku === price.sku);
    if (!variant) {
      throw new Error(`Variante não encontrada para a promoção: ${price.sku}`);
    }
    return {
      amount: price.amount,
      currency_code: "brl",
      variant_id: variant.id,
    };
  });

  await createPriceListsWorkflow(container).run({
    input: {
      price_lists_data: [
        {
          title,
          description: "Preços promocionais das coleções da loja.",
          status: "active",
          type: "sale",
          prices,
        },
      ],
    },
  });
  logger.info("Finished seeding promotional prices.");
}

const productImages = [
  { handle: "pano-de-prato", url: "/promocoes/pano-de-prato.jpg" },
  { handle: "detergente", url: "/promocoes/detergente.jpg" },
  { handle: "sabonete", url: "/promocoes/sabonete.jpg" },
  { handle: "arroz", url: "/promocoes/arroz.jpg" },
];

export async function seedProductImages({
  container,
}: {
  container: MedusaContainer;
}) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER);
  const query = container.resolve(ContainerRegistrationKeys.QUERY);
  const { data: products } = await query.graph({
    entity: "product",
    fields: ["id", "handle", "thumbnail"],
    filters: {
      handle: productImages.map((image) => image.handle),
    },
  });

  const pending = productImages.flatMap((image) => {
    const product = products.find((item) => item.handle === image.handle);
    if (!product || product.thumbnail) {
      return [];
    }
    return [{ id: product.id, url: image.url }];
  });

  if (!pending.length) {
    logger.info("Product images already exist.");
    return;
  }

  await updateProductsWorkflow(container).run({
    input: {
      products: pending.map((product) => ({
        id: product.id,
        thumbnail: product.url,
        images: [{ url: product.url }],
      })),
    },
  });
  logger.info("Finished seeding product images.");
}
