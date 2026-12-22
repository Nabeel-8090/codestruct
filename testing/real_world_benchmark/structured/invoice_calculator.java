class InvoiceLine {
    final String sku;
    final double unitPrice;
    final int quantity;

    InvoiceLine(String sku, double unitPrice, int quantity) {
        this.sku = sku;
        this.unitPrice = unitPrice;
        this.quantity = quantity;
    }

    double subtotal() {
        if (unitPrice <= 0 || quantity <= 0) {
            return 0.0;
        }
        return unitPrice * quantity;
    }
}

public class InvoiceCalculator {
    private static final double DEFAULT_TAX_RATE = 0.08;

    public InvoiceLine createLine(String sku, double price, int qty) {
        String cleanSku = sku == null ? "" : sku.trim();
        return new InvoiceLine(cleanSku, Math.max(0.0, price), Math.max(0, qty));
    }

    public double computeTotal(InvoiceLine line, double discountRate) {
        double safeDiscount = Math.max(0.0, Math.min(0.5, discountRate));
        double discounted = line.subtotal() * (1.0 - safeDiscount);
        return Math.round(discounted * (1.0 + DEFAULT_TAX_RATE) * 100.0) / 100.0;
    }
}
