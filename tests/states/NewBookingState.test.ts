import { NewBookingState } from '../../src/states/NewBookingState';
import { ConfirmedBookingState } from '../../src/states/ConfirmedBookingState';
import { CanceledBookingState } from '../../src/states/CanceledBookingState';
import { BookingContext } from '../../src/core/BookingContext';
import { BookingStateType } from '../../src/states/BookingStateType';

describe('NewBookingState', () => {
  let context: jest.Mocked<BookingContext>;
  let state: NewBookingState;

  beforeEach(() => {
    context = {
      changeState: jest.fn(),
    };
    state = new NewBookingState();
  });

  it('should have a status of NEW', () => {
    expect(state.getStatus()).toBe(BookingStateType.NEW);
  });

  it('should transition to ConfirmedBookingState on confirm', () => {
    state.confirm(context);
    expect(context.changeState).toHaveBeenCalledTimes(1);
    expect(context.changeState).toHaveBeenCalledWith(expect.any(ConfirmedBookingState));
  });

  it('should transition to CanceledBookingState on cancel', () => {
    state.cancel(context);
    expect(context.changeState).toHaveBeenCalledTimes(1);
    expect(context.changeState).toHaveBeenCalledWith(expect.any(CanceledBookingState));
  });
});
