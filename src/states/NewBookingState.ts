import { BookingState } from './BookingState';
import { BookingContext } from '../core/BookingContext';
import { BookingStateType } from './BookingStateType';
import { ConfirmedBookingState } from './ConfirmedBookingState';
import { CanceledBookingState } from './CanceledBookingState';

export class NewBookingState implements BookingState {
  public confirm(context: BookingContext): void {
    console.log('Booking confirmed.');
    context.changeState(new ConfirmedBookingState());
  }

  public cancel(context: BookingContext): void {
    console.log('Booking canceled.');
    context.changeState(new CanceledBookingState());
  }

  public getStatus(): BookingStateType {
    return BookingStateType.NEW;
  }
}
