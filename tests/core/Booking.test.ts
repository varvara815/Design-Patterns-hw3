import { Booking } from '../../src/core/Booking';
import { BookingState } from '../../src/states/BookingState';
import { BookingStateType } from '../../src/states/BookingStateType';

describe('Booking', () => {
  const bookingDetails = {
    id: 'BK123',
    roomNumber: '101',
    guestName: 'Jane Doe',
    checkInDate: new Date('2099-01-01'),
    checkOutDate: new Date('2099-01-05'),
  };

  it('should be created with a NEW state using the static factory method', () => {
    const booking = Booking.create(
      bookingDetails.id,
      bookingDetails.roomNumber,
      bookingDetails.guestName,
      bookingDetails.checkInDate,
      bookingDetails.checkOutDate
    );

    expect(booking).toBeInstanceOf(Booking);
    expect(booking.getStatus()).toEqual(BookingStateType.NEW);
  });

  describe('Validation', () => {
    it('should throw an error if check-in date is not before check-out date', () => {
      expect(() => {
        Booking.create(
          bookingDetails.id,
          bookingDetails.roomNumber,
          bookingDetails.guestName,
          new Date('2099-01-05'), // Check-in
          new Date('2099-01-05') // Check-out
        );
      }).toThrow('Check-in date must be before check-out date');
    });

    it('should throw an error if guest name is empty', () => {
        expect(() => {
          Booking.create(
            bookingDetails.id,
            bookingDetails.roomNumber,
            '  ', // Empty guest name
            bookingDetails.checkInDate,
            bookingDetails.checkOutDate
          );
        }).toThrow('Guest name is required');
    });

    it('should throw an error if room number is empty', () => {
        expect(() => {
          Booking.create(
            bookingDetails.id,
            '  ', // Empty room number
            bookingDetails.guestName,
            bookingDetails.checkInDate,
            bookingDetails.checkOutDate
          );
        }).toThrow('Room number is required');
    });
  });


  it('should delegate confirm operation to its state', () => {
    const mockState: jest.Mocked<BookingState> = {
      confirm: jest.fn(),
      cancel: jest.fn(),
      getStatus: jest.fn(),
    };

    const booking = Booking.create(
        bookingDetails.id,
        bookingDetails.roomNumber,
        bookingDetails.guestName,
        bookingDetails.checkInDate,
        bookingDetails.checkOutDate
      );
    
    // Manually inject mock state for testing delegation
    booking.changeState(mockState);

    booking.confirm();

    expect(mockState.confirm).toHaveBeenCalledTimes(1);
    expect(mockState.confirm).toHaveBeenCalledWith(booking);
  });

  it('should delegate cancel operation to its state', () => {
    const mockState: jest.Mocked<BookingState> = {
        confirm: jest.fn(),
        cancel: jest.fn(),
        getStatus: jest.fn(),
      };
  
      const booking = Booking.create(
          bookingDetails.id,
          bookingDetails.roomNumber,
          bookingDetails.guestName,
          bookingDetails.checkInDate,
          bookingDetails.checkOutDate
        );
      
      // Manually inject mock state for testing delegation
      booking.changeState(mockState);
  
      booking.cancel();
  
      expect(mockState.cancel).toHaveBeenCalledTimes(1);
      expect(mockState.cancel).toHaveBeenCalledWith(booking);
  });
});
