import { IRoomService } from '../services/RoomService';
import { IPaymentService } from '../services/PaymentService';
import { INotificationService } from '../services/NotificationService';
import { Booking } from '../core/Booking';
import { IBookingRepository } from '../repositories/IBookingRepository';
import { BookingStateType } from '../states/BookingStateType';

const DEFAULT_BOOKING_PRICE = 100;

export class HotelBookingFacade {
  constructor(
    private roomService: IRoomService,
    private paymentService: IPaymentService,
    private notificationService: INotificationService,
    private bookingRepository: IBookingRepository,
    private bookingPrice: number = DEFAULT_BOOKING_PRICE
  ) {}

  public createBooking(
    guestName: string,
    roomNumber: string,
    checkInDate: Date,
    checkOutDate: Date
  ): string {
    if (
      !this.roomService.checkAvailability(roomNumber, checkInDate, checkOutDate)
    ) {
      throw new Error('The room is not available for the selected dates.');
    }

    const bookingId = `BK${Date.now()}`;
    const newBooking = Booking.create(
      bookingId,
      roomNumber,
      guestName,
      checkInDate,
      checkOutDate
    );
    this.bookingRepository.save(newBooking);

    console.log(`Booking created with ID: ${bookingId}`);
    return bookingId;
  }

  public confirmBooking(bookingId: string): void {
    const booking = this.getBookingById(bookingId);

    if (booking.getStatus() !== BookingStateType.NEW) {
      throw new Error(
        `Only new bookings can be confirmed. Current state: ${booking.getStatus()}`
      );
    }

    let paymentProcessed = false;
    try {
      // 1. Process external operations that can fail
      if (!this.paymentService.processPayment(this.bookingPrice)) {
        throw new Error('Payment processing failed.');
      }
      paymentProcessed = true; // Mark payment as successful

      this.roomService.reserveRoom(booking.roomNumber);

      // 2. Only change state after all external operations succeed
      booking.confirm();

      // 3. Notify the user
      this.notificationService.sendConfirmation(booking.guestName, bookingId);
    } catch (error: unknown) {
      console.error(
        'An error occurred during booking confirmation. Reverting changes.',
        error
      );
      // If payment went through but a later step failed, refund the payment.
      if (paymentProcessed) {
        this.paymentService.refundPayment(this.bookingPrice);
      }

      const errorMessage =
        error instanceof Error ? error.message : String(error);
      throw new Error(`Booking confirmation failed: ${errorMessage}`);
    }
  }

  public cancelBooking(bookingId: string): void {
    const booking = this.getBookingById(bookingId);
    const currentStatus = booking.getStatus(); // Get status before changing it

    try {
      // Perform external operations first
      this.roomService.releaseRoom(booking.roomNumber);
      if (currentStatus === BookingStateType.CONFIRMED) {
        this.paymentService.refundPayment(this.bookingPrice);
      }

      // Only change state after external operations succeed
      booking.cancel();

      // Notify last
      this.notificationService.sendCancellation(booking.guestName, bookingId);
    } catch (error: unknown) {
      console.error('An error occurred during booking cancellation.', error);
      // Here, the system might be in an inconsistent state if only some operations succeeded.
      // A more robust implementation would require a saga or command pattern.
      const errorMessage =
        error instanceof Error ? error.message : String(error);
      throw new Error(`Booking cancellation failed: ${errorMessage}`);
    }
  }

  public getBookingStatus(bookingId: string): BookingStateType {
    return this.getBookingById(bookingId).getStatus();
  }

  private getBookingById(bookingId: string): Booking {
    const booking = this.bookingRepository.findById(bookingId);
    if (!booking) {
      throw new Error('Booking not found.');
    }
    return booking;
  }
}
