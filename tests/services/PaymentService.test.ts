import { PaymentService } from '../../src/services/PaymentService';

describe('PaymentService', () => {
  let service: PaymentService;
  let consoleSpy: jest.SpyInstance;

  beforeEach(() => {
    service = new PaymentService();
    consoleSpy = jest.spyOn(console, 'log').mockImplementation(() => {});
  });

  afterEach(() => {
    consoleSpy.mockRestore();
  });

  it('should log a processing message and return true', () => {
    const amount = 150;
    const result = service.processPayment(amount);
    
    expect(consoleSpy).toHaveBeenCalledWith(`Processing payment of $${amount}...`);
    expect(result).toBe(true);
  });

  it('should log a refund message', () => {
    const amount = 200;
    service.refundPayment(amount);

    expect(consoleSpy).toHaveBeenCalledWith(`Refunding payment of $${amount}.`);
  });
});
