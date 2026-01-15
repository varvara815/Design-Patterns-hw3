import { BookingContext } from './BookingContext';
import { BookingState } from '../states/BookingState';
import { BookingStateType } from '../states/BookingStateType';
import { NewBookingState } from '../states/NewBookingState';

export class Booking implements BookingContext {
  private state!: BookingState;

  private constructor(
    public readonly id: string,
    public readonly roomNumber: string,
    public readonly guestName: string,
    public readonly checkInDate: Date,
    public readonly checkOutDate: Date
  ) {
    this.validate();
  }

  public static create(
    id: string,
    roomNumber: string,
    guestName: string,
    checkInDate: Date,
    checkOutDate: Date
  ): Booking {
    const booking = new Booking(
      id,
      roomNumber,
      guestName,
      checkInDate,
      checkOutDate
    );
    booking.changeState(new NewBookingState());
    return booking;
  }

  public changeState(newState: BookingState): void {
    this.state = newState;
  }

  public confirm(): void {
    this.state.confirm(this);
  }

  public cancel(): void {
    this.state.cancel(this);
  }

  public getStatus(): BookingStateType {
    return this.state.getStatus();
  }

  private validate(): void {
    if (!this.guestName?.trim()) {
      throw new Error('Guest name is required');
    }
    if (!this.roomNumber?.trim()) {
      throw new Error('Room number is required');
    }
    if (this.checkInDate >= this.checkOutDate) {
      throw new Error('Check-in date must be before check-out date');
    }
  }
}
