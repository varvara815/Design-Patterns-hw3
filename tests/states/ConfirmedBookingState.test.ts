import { ConfirmedBookingState } from '../../src/states/ConfirmedBookingState';
import { CanceledBookingState } from '../../src/states/CanceledBookingState';
import { BookingContext } from '../../src/core/BookingContext';
import { BookingStateType } from '../../src/states/BookingStateType';

describe('ConfirmedBookingState', () => {
  let context: jest.Mocked<BookingContext>;
  let state: ConfirmedBookingState;

  beforeEach(() => {
    context = {
      changeState: jest.fn(),
    };
    state = new ConfirmedBookingState();
  });

  it('should have a status of CONFIRMED', () => {
    expect(state.getStatus()).toBe(BookingStateType.CONFIRMED);
  });

  it('should throw an error on confirm', () => {
    expect(() => state.confirm(context)).toThrow('The booking has already been confirmed.');
    expect(context.changeState).not.toHaveBeenCalled();
  });

  it('should transition to CanceledBookingState on cancel', () => {
    state.cancel(context);
    expect(context.changeState).toHaveBeenCalledTimes(1);
    expect(context.changeState).toHaveBeenCalledWith(expect.any(CanceledBookingState));
  });
});
