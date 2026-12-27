import { MedusaContainer } from "@medusajs/framework";
import { ContainerRegistrationKeys } from "@medusajs/framework/utils";
import { updateRegionsWorkflow } from "@medusajs/medusa/core-flows";
import { storePaymentProviderIds } from "../modules/pagamento-loja/service";
import { pixPaymentProviderId } from "../modules/pagamento-pix/service";

const regionPaymentProviderIds = [
  ...storePaymentProviderIds,
  pixPaymentProviderId,
];

export default async function formasPagamento({
  container,
}: {
  container: MedusaContainer;
}) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER);
  const query = container.resolve(ContainerRegistrationKeys.QUERY);

  const { data: regions } = await query.graph({
    entity: "region",
    fields: ["id", "name", "payment_providers.id"],
  });

  for (const region of regions) {
    const current = (region.payment_providers ?? [])
      .map((provider) => provider?.id)
      .filter((id): id is string => Boolean(id))
      .sort();
    const next = [...regionPaymentProviderIds].sort();
    const same =
      current.length === next.length &&
      current.every((id: string, index: number) => id === next[index]);

    if (same) {
      logger.info(
        `A região ${region.name} já tem as formas de pagamento da loja.`
      );
      continue;
    }

    await updateRegionsWorkflow(container).run({
      input: {
        selector: { id: region.id },
        update: { payment_providers: [...regionPaymentProviderIds] },
      },
    });
    logger.info(
      `A região ${region.name} passou a aceitar as formas de pagamento da loja.`
    );
  }
}
