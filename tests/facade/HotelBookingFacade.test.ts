import { HotelBookingFacade } from '../../src/facade/HotelBookingFacade';
import { Booking } from '../../src/core/Booking';
import { IBookingRepository } from '../../src/repositories/IBookingRepository';
import { IPaymentService } from '../../src/services/PaymentService';
import { IRoomService } from '../../src/services/RoomService';
import { INotificationService } from '../../src/services/NotificationService';
import { BookingStateType } from '../../src/states/BookingStateType';

// Mocks
const mockRoomService: jest.Mocked<IRoomService> = {
  checkAvailability: jest.fn(),
  reserveRoom: jest.fn(),
  releaseRoom: jest.fn(),
};

const mockPaymentService: jest.Mocked<IPaymentService> = {
  processPayment: jest.fn(),
  refundPayment: jest.fn(),
};

const mockNotificationService: jest.Mocked<INotificationService> = {
  sendConfirmation: jest.fn(),
  sendCancellation: jest.fn(),
};

// In-memory repository for testing
const bookingStore = new Map<string, Booking>();
const mockBookingRepository: jest.Mocked<IBookingRepository> = {
  findById: jest.fn(),
  save: jest.fn(),
};

describe('HotelBookingFacade', () => {
  let facade: HotelBookingFacade;

  beforeEach(() => {
    // Reset all mocks to a clean state before each test to ensure isolation
    mockRoomService.checkAvailability.mockReset();
    mockRoomService.reserveRoom.mockReset();
    mockRoomService.releaseRoom.mockReset();
    mockPaymentService.processPayment.mockReset();
    mockPaymentService.refundPayment.mockReset();
    mockNotificationService.sendConfirmation.mockReset();
    mockNotificationService.sendCancellation.mockReset();
    mockBookingRepository.findById.mockReset();
    mockBookingRepository.save.mockReset();

    // Clear the in-memory store
    bookingStore.clear();
    
    // Re-establish default mock implementations for the repository
    mockBookingRepository.findById.mockImplementation(id => bookingStore.get(id));
    mockBookingRepository.save.mockImplementation(booking => {
      bookingStore.set(booking.id, booking);
    });

    facade = new HotelBookingFacade(
      mockRoomService,
      mockPaymentService,
      mockNotificationService,
      mockBookingRepository
    );
  });

  describe('createBooking', () => {
    it('should create a booking successfully when the room is available', () => {
      mockRoomService.checkAvailability.mockReturnValue(true);

      const bookingId = facade.createBooking('John Doe', '101', new Date(), new Date('2099-12-31'));

      expect(bookingId).toBeDefined();
      expect(mockBookingRepository.save).toHaveBeenCalledTimes(1);
      const savedBooking = bookingStore.get(bookingId);
      expect(savedBooking).toBeDefined();
      expect(savedBooking?.getStatus()).toEqual(BookingStateType.NEW);
    });

    it('should throw an error if the room is not available', () => {
      mockRoomService.checkAvailability.mockReturnValue(false);

      expect(() => {
        facade.createBooking('John Doe', '101', new Date(), new Date());
      }).toThrow('The room is not available for the selected dates.');
    });
  });

  describe('confirmBooking', () => {
    it('should confirm a new booking successfully', () => {
      // Arrange
      mockRoomService.checkAvailability.mockReturnValue(true);
      mockPaymentService.processPayment.mockReturnValue(true);
      const bookingId = facade.createBooking('John Doe', '101', new Date(), new Date('2099-12-31'));

      // Act
      facade.confirmBooking(bookingId);

      // Assert
      expect(mockPaymentService.processPayment).toHaveBeenCalledTimes(1);
      expect(mockRoomService.reserveRoom).toHaveBeenCalledWith('101');
      expect(mockNotificationService.sendConfirmation).toHaveBeenCalledTimes(1);
      const confirmedBooking = bookingStore.get(bookingId);
      expect(confirmedBooking?.getStatus()).toEqual(BookingStateType.CONFIRMED);
    });

    it('should throw an error if trying to confirm a non-new booking', () => {
      // Arrange
      mockRoomService.checkAvailability.mockReturnValue(true);
      mockPaymentService.processPayment.mockReturnValue(true);
      const bookingId = facade.createBooking('John Doe', '101', new Date(), new Date('2099-12-31'));
      facade.confirmBooking(bookingId); // First confirmation is successful

      // Act & Assert
      expect(() => facade.confirmBooking(bookingId)).toThrow(
        `Only new bookings can be confirmed. Current state: ${BookingStateType.CONFIRMED}`
      );
    });

    it('should throw and refund payment if room reservation fails after payment', () => {
        // Arrange
        mockRoomService.checkAvailability.mockReturnValue(true);
        mockPaymentService.processPayment.mockReturnValue(true); // Payment succeeds
        mockRoomService.reserveRoom.mockImplementation(() => {
            throw new Error('Reservation system offline'); // Room reservation fails
        });
        const bookingId = facade.createBooking('John Doe', '101', new Date(), new Date('2099-12-31'));

        // Act & Assert
        expect(() => facade.confirmBooking(bookingId)).toThrow('Booking confirmation failed: Reservation system offline');
        expect(mockPaymentService.processPayment).toHaveBeenCalledTimes(1);
        expect(mockPaymentService.refundPayment).toHaveBeenCalledTimes(1); // Crucially, a refund is issued
        
        const booking = bookingStore.get(bookingId);
        // The state should NOT have changed to CONFIRMED
        expect(booking?.getStatus()).toEqual(BookingStateType.NEW);
    });
  });

  describe('cancelBooking', () => {
    it('should cancel a new booking without a refund', () => {
        // Arrange
        mockRoomService.checkAvailability.mockReturnValue(true);
        const bookingId = facade.createBooking('John Doe', '101', new Date(), new Date('2099-12-31'));

        // Act
        facade.cancelBooking(bookingId);

        // Assert
        expect(mockRoomService.releaseRoom).toHaveBeenCalledWith('101');
        expect(mockPaymentService.refundPayment).not.toHaveBeenCalled();
        expect(mockNotificationService.sendCancellation).toHaveBeenCalledTimes(1);
        const cancelledBooking = bookingStore.get(bookingId);
        expect(cancelledBooking?.getStatus()).toEqual(BookingStateType.CANCELED);
    });

    it('should cancel a confirmed booking with a refund', () => {
        // Arrange
        mockRoomService.checkAvailability.mockReturnValue(true);
        mockPaymentService.processPayment.mockReturnValue(true);
        const bookingId = facade.createBooking('John Doe', '101', new Date(), new Date('2099-12-31'));
        facade.confirmBooking(bookingId);

        // Act
        facade.cancelBooking(bookingId);

        // Assert
        expect(mockRoomService.releaseRoom).toHaveBeenCalledWith('101');
        expect(mockPaymentService.refundPayment).toHaveBeenCalledTimes(1);
        expect(mockNotificationService.sendCancellation).toHaveBeenCalledTimes(1);
        const cancelledBooking = bookingStore.get(bookingId);
        expect(cancelledBooking?.getStatus()).toEqual(BookingStateType.CANCELED);
    });

    it('should throw an error if trying to cancel an already-canceled booking', () => {
      // Arrange
      mockRoomService.checkAvailability.mockReturnValue(true);
      const bookingId = facade.createBooking('John Doe', '101', new Date(), new Date('2099-12-31'));
      facade.cancelBooking(bookingId); // Cancel it once

      // Act & Assert
      expect(() => facade.cancelBooking(bookingId)).toThrow(
        'The booking has already been canceled.'
      );
    });
  });

  describe('General', () => {
    it('should throw an error when trying to get a non-existent booking', () => {
      expect(() => facade.getBookingStatus('non-existent-id')).toThrow('Booking not found.');
    });
  });
});
