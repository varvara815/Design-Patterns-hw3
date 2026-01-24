export interface INotificationService {
  sendConfirmation(guestName: string, bookingId: string): void;
  sendCancellation(guestName: string, bookingId: string): void;
}

export class NotificationService implements INotificationService {
  public sendConfirmation(guestName: string, bookingId: string): void {
    console.log(`Confirmation sent to ${guestName} for booking ${bookingId}.`);
  }

  public sendCancellation(guestName: string, bookingId: string): void {
    console.log(
      `Cancellation notification sent to ${guestName} for booking ${bookingId}.`
    );
  }
}
