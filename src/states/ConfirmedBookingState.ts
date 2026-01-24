import { BookingState } from './BookingState';
import { BookingContext } from '../core/BookingContext';
import { BookingStateType } from './BookingStateType';
import { CanceledBookingState } from './CanceledBookingState';

export class ConfirmedBookingState implements BookingState {
  public confirm(_context: BookingContext): void {
    throw new Error('The booking has already been confirmed.');
  }

  public cancel(context: BookingContext): void {
    console.log('Booking canceled.');
    context.changeState(new CanceledBookingState());
  }

  public getStatus(): BookingStateType {
    return BookingStateType.CONFIRMED;
  }
}
