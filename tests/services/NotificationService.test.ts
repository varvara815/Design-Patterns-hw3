import { NotificationService } from '../../src/services/NotificationService';

describe('NotificationService', () => {
  let service: NotificationService;
  let consoleSpy: jest.SpyInstance;

  beforeEach(() => {
    service = new NotificationService();
    consoleSpy = jest.spyOn(console, 'log').mockImplementation(() => {});
  });

  afterEach(() => {
    consoleSpy.mockRestore();
  });

  it('should log a confirmation message', () => {
    service.sendConfirmation('Alice', 'BK123');
    expect(consoleSpy).toHaveBeenCalledWith(
      'Confirmation sent to Alice for booking BK123.'
    );
  });

  it('should log a cancellation message', () => {
    service.sendCancellation('Bob', 'BK456');
    expect(consoleSpy).toHaveBeenCalledWith(
      'Cancellation notification sent to Bob for booking BK456.'
    );
  });
});
