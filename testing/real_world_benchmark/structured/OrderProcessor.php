<?php

interface PaymentGateway
{
    public function charge(int $cents): bool;
}

class OrderProcessor
{
    public function __construct(private PaymentGateway $gateway) {}

    public function checkout(int $cents): bool
    {
        if ($cents <= 0) {
            return false;
        }
        return $this->gateway->charge($cents);
    }
}
