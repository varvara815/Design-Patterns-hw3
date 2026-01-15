import { BookingState } from '../states/BookingState';

export interface BookingContext {
  changeState(newState: BookingState): void;
}
