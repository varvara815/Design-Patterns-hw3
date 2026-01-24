import { RoomService } from '../../src/services/RoomService';

describe('RoomService', () => {
  let service: RoomService;
  let consoleSpy: jest.SpyInstance;

  beforeEach(() => {
    service = new RoomService();
    consoleSpy = jest.spyOn(console, 'log').mockImplementation(() => {});
  });

  afterEach(() => {
    consoleSpy.mockRestore();
  });

  it('should log an availability check and return true', () => {
    const roomNumber = '101';
    const result = service.checkAvailability(roomNumber, new Date(), new Date());

    expect(consoleSpy).toHaveBeenCalledWith(`Checking availability for room ${roomNumber}...`);
    expect(result).toBe(true);
  });

  it('should log a reservation message', () => {
    const roomNumber = '202';
    service.reserveRoom(roomNumber);
    expect(consoleSpy).toHaveBeenCalledWith(`Room ${roomNumber} has been reserved.`);
  });

  it('should log a release message', () => {
    const roomNumber = '303';
    service.releaseRoom(roomNumber);
    expect(consoleSpy).toHaveBeenCalledWith(`Room ${roomNumber} has been released.`);
  });
});
