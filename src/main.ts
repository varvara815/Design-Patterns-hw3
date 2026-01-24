import { HotelBookingFacade } from './facade/HotelBookingFacade';
import { InMemoryBookingRepository } from './repositories/InMemoryBookingRepository';
import { NotificationService } from './services/NotificationService';
import { PaymentService } from './services/PaymentService';
import { RoomService } from './services/RoomService';

async function main() {
  console.log('Setting up booking system');

  // 1. Initialize all dependencies
  const bookingRepository = new InMemoryBookingRepository();
  const roomService = new RoomService();
  const paymentService = new PaymentService();
  const notificationService = new NotificationService();

  // 2. Create the facade
  const bookingFacade = new HotelBookingFacade(
    roomService,
    paymentService,
    notificationService,
    bookingRepository
  );

  console.log('\nScenario 1: Successful Booking and Cancellation');

  // 3. Create a new booking
  console.log('\nStep 1: Creating a new booking for room 101...');
  const bookingId = bookingFacade.createBooking(
    'John Doe',
    '101',
    new Date(),
    new Date(Date.now() + 24 * 60 * 60 * 1000) // Tomorrow
  );
  console.log(`Booking created with ID: ${bookingId}`);
  console.log(`Current Status: ${bookingFacade.getBookingStatus(bookingId)}`);

  // 4. Confirm the booking
  console.log('\nStep 2: Confirming the booking...');
  try {
    bookingFacade.confirmBooking(bookingId);
    console.log('Booking confirmed successfully.');
    console.log(`Current Status: ${bookingFacade.getBookingStatus(bookingId)}`);
  } catch (e: unknown) {
    const errorMessage = e instanceof Error ? e.message : String(e);
    console.error(errorMessage);
  }

  // 5. Try to confirm again (should fail)
  console.log('\nStep 3: Trying to confirm the same booking again...');
  try {
    bookingFacade.confirmBooking(bookingId);
  } catch (e: unknown) {
    const errorMessage = e instanceof Error ? e.message : String(e);
    console.error(`Caught expected error: ${errorMessage}`);
  }

  // 6. Cancel the booking
  console.log('\nStep 4: Cancelling the booking...');
  try {
    bookingFacade.cancelBooking(bookingId);
    console.log('Booking canceled successfully.');
    console.log(`Current Status: ${bookingFacade.getBookingStatus(bookingId)}`);
  } catch (e: unknown) {
    const errorMessage = e instanceof Error ? e.message : String(e);
    console.error(errorMessage);
  }

  console.log('\nEnd of Scenario');
}

main().catch((error) => {
  console.error('An unexpected error occurred:', error);
});
