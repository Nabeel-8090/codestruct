"""Clean repository + service layer using Protocol abstractions."""

from dataclasses import dataclass
from typing import Optional, Protocol


@dataclass(frozen=True)
class Invoice:
    invoice_id: str
    customer_id: str
    amount_cents: int
    paid: bool = False


class InvoiceRepository(Protocol):
    def find_by_id(self, invoice_id: str) -> Optional[Invoice]: ...
    def save(self, invoice: Invoice) -> Invoice: ...


class InvoiceService:
    def __init__(self, repository: InvoiceRepository) -> None:
        self._repository = repository

    def get_invoice(self, invoice_id: str) -> Optional[Invoice]:
        clean = invoice_id.strip()
        if not clean:
            return None
        return self._repository.find_by_id(clean)

    def mark_paid(self, invoice_id: str) -> Invoice:
        current = self.get_invoice(invoice_id)
        if current is None:
            raise ValueError(f"Invoice not found: {invoice_id}")
        updated = Invoice(
            invoice_id=current.invoice_id,
            customer_id=current.customer_id,
            amount_cents=current.amount_cents,
            paid=True,
        )
        return self._repository.save(updated)
