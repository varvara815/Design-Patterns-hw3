export interface IPaymentService {
  processPayment(amount: number): boolean;
  refundPayment(amount: number): void;
}

export class PaymentService implements IPaymentService {
  public processPayment(amount: number): boolean {
    console.log(`Processing payment of $${amount}...`);
    // In a real application, this would involve interacting with a payment gateway.
    return true;
  }

  public refundPayment(amount: number): void {
    console.log(`Refunding payment of $${amount}.`);
  }
}
