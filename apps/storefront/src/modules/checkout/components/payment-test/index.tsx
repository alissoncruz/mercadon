import { Badge } from "@modules/common/components/ui"

const PaymentTest = ({ className }: { className?: string }) => {
  return (
    <Badge color="orange" className={className}>
      <span className="font-semibold">Atenção:</span> Somente para testes.
    </Badge>
  )
}

export default PaymentTest
