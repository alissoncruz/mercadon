import { ModuleProvider, Modules } from "@medusajs/framework/utils"
import {
  CreditoPaymentProvider,
  DebitoPaymentProvider,
  DinheiroPaymentProvider,
  RetiradaPaymentProvider,
} from "./service"

export default ModuleProvider(Modules.PAYMENT, {
  services: [
    RetiradaPaymentProvider,
    CreditoPaymentProvider,
    DebitoPaymentProvider,
    DinheiroPaymentProvider,
  ],
})
