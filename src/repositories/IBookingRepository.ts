import { Booking } from '../core/Booking';

export interface IBookingRepository {
  save(booking: Booking): void;
  findById(id: string): Booking | undefined;
}
