"""Clean Strategy + DI payment calculation module."""

from dataclasses import dataclass
from typing import Protocol


class DiscountStrategy(Protocol):
    def apply(self, subtotal: float) -> float: ...


@dataclass(frozen=True)
class NoDiscount:
    def apply(self, subtotal: float) -> float:
        return subtotal


@dataclass(frozen=True)
class PercentageDiscount:
    rate: float

    def apply(self, subtotal: float) -> float:
        clamped = max(0.0, min(self.rate, 0.9))
        return round(subtotal * (1.0 - clamped), 2)


class PaymentCalculator:
    def __init__(self, strategy: DiscountStrategy, tax_rate: float = 0.0) -> None:
        self._strategy = strategy
        self._tax_rate = max(0.0, tax_rate)

    def total(self, amounts: list[float]) -> float:
        subtotal = sum(a for a in amounts if a > 0)
        discounted = self._strategy.apply(subtotal)
        return round(discounted * (1.0 + self._tax_rate), 2)


def create_calculator(rate: float, tax_rate: float = 0.0) -> PaymentCalculator:
    strategy: DiscountStrategy = PercentageDiscount(rate) if rate > 0 else NoDiscount()
    return PaymentCalculator(strategy=strategy, tax_rate=tax_rate)
