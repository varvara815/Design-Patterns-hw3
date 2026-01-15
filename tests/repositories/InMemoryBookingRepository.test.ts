import { InMemoryBookingRepository } from '../../src/repositories/InMemoryBookingRepository';
import { Booking } from '../../src/core/Booking';

describe('InMemoryBookingRepository', () => {
  let repository: InMemoryBookingRepository;
  let booking: Booking;

  beforeEach(() => {
    repository = new InMemoryBookingRepository();
    booking = Booking.create(
      'BK001',
      '101',
      'Test Guest',
      new Date('2099-10-10'),
      new Date('2099-10-11')
    );
  });

  it('should save a booking and find it by ID', () => {
    repository.save(booking);
    const foundBooking = repository.findById('BK001');

    expect(foundBooking).toBeDefined();
    expect(foundBooking).toBe(booking);
  });

  it('should return undefined if booking is not found', () => {
    const foundBooking = repository.findById('BK-NON-EXISTENT');
    expect(foundBooking).toBeUndefined();
  });

  it('should overwrite an existing booking with the same ID', () => {
    repository.save(booking);
    
    const updatedBooking = Booking.create(
        'BK001', // Same ID
        '102',   // Different room
        'Test Guest Updated',
        new Date('2099-10-10'),
        new Date('2099-10-11')
    );

    repository.save(updatedBooking);
    const foundBooking = repository.findById('BK001');

    expect(foundBooking).toBe(updatedBooking);
    expect(foundBooking?.roomNumber).toBe('102');
  });
});
