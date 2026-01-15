import { CanceledBookingState } from '../../src/states/CanceledBookingState';
import { BookingContext } from '../../src/core/BookingContext';
import { BookingStateType } from '../../src/states/BookingStateType';

describe('CanceledBookingState', () => {
  let context: jest.Mocked<BookingContext>;
  let state: CanceledBookingState;

  beforeEach(() => {
    context = {
      changeState: jest.fn(),
    };
    state = new CanceledBookingState();
  });

  it('should have a status of CANCELED', () => {
    expect(state.getStatus()).toBe(BookingStateType.CANCELED);
  });

  it('should throw an error on confirm', () => {
    expect(() => state.confirm(context)).toThrow('A canceled booking cannot be confirmed.');
    expect(context.changeState).not.toHaveBeenCalled();
  });

  it('should throw an error on cancel', () => {
    expect(() => state.cancel(context)).toThrow('The booking has already been canceled.');
    expect(context.changeState).not.toHaveBeenCalled();
  });
});
