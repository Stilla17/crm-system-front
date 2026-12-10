import { CounterpartyDocumentsView } from "src/components/sales/counterparty/CounterpartyDocumentsView";

export default async function CustomerPage({
  params,
}: PageProps<"/sales/customers/[customerId]">) {
  const { customerId } = await params;

  return (
    <div className="p-3 sm:p-5">
      <CounterpartyDocumentsView customerId={customerId} />
    </div>
  );
}
