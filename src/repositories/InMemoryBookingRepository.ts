import { Booking } from '../core/Booking';
import { IBookingRepository } from './IBookingRepository';

export class InMemoryBookingRepository implements IBookingRepository {
  private bookings = new Map<string, Booking>();

  public save(booking: Booking): void {
    this.bookings.set(booking.id, booking);
  }

  public findById(id: string): Booking | undefined {
    return this.bookings.get(id);
  }
}
