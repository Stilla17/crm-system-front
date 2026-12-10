import { notFound } from "next/navigation";
import { CounterpartyDocumentView } from "src/components/sales/counterparty/CounterpartyDocumentView";
import type { CounterpartyDocumentType } from "src/types/counterparty-document.type";

const DOCUMENT_TYPES: readonly CounterpartyDocumentType[] = [
  "demand",
  "salesreturn",
  "paymentin",
  "cashin",
];

const isDocumentType = (value: string): value is CounterpartyDocumentType =>
  (DOCUMENT_TYPES as readonly string[]).includes(value);

export default async function CustomerDocumentPage({
  params,
}: PageProps<"/sales/customers/[customerId]/documents/[type]/[documentId]">) {
  const { customerId, type, documentId } = await params;

  if (!isDocumentType(type)) notFound();

  return (
    <div className="p-3 sm:p-5">
      {/* key: bog'langan hujjatga o'tganda qidiruv holati tozalansin. */}
      <CounterpartyDocumentView
        key={`${type}-${documentId}`}
        customerId={customerId}
        type={type}
        documentId={documentId}
      />
    </div>
  );
}
