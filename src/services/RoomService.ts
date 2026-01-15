export interface IRoomService {
  checkAvailability(roomNumber: string, checkIn: Date, checkOut: Date): boolean;
  reserveRoom(roomNumber: string): void;
  releaseRoom(roomNumber: string): void;
}

export class RoomService implements IRoomService {
  public checkAvailability(
    roomNumber: string,
    checkIn: Date,
    checkOut: Date
  ): boolean {
    console.log(`Checking availability for room ${roomNumber}...`);
    // In a real application, this would involve checking a database.
    return true;
  }

  public reserveRoom(roomNumber: string): void {
    console.log(`Room ${roomNumber} has been reserved.`);
  }

  public releaseRoom(roomNumber: string): void {
    console.log(`Room ${roomNumber} has been released.`);
  }
}
