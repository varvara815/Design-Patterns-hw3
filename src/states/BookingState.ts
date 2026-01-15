import { BookingContext } from '../core/BookingContext';
import { BookingStateType } from './BookingStateType';

export interface BookingState {
  confirm(context: BookingContext): void;
  cancel(context: BookingContext): void;
  getStatus(): BookingStateType;
}
