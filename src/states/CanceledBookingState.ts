import { BookingState } from './BookingState';
import { BookingContext } from '../core/BookingContext';
import { BookingStateType } from './BookingStateType';

export class CanceledBookingState implements BookingState {
  public confirm(_context: BookingContext): void {
    throw new Error('A canceled booking cannot be confirmed.');
  }

  public cancel(_context: BookingContext): void {
    throw new Error('The booking has already been canceled.');
  }

  public getStatus(): BookingStateType {
    return BookingStateType.CANCELED;
  }
}
