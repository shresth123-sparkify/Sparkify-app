/**
 * DUMMY STUDENT DATA. Edit freely.
 *
 * Use fictional names and details only. Nothing here should belong to a real
 * student. `getUserData()` in `src/data/user.ts` reads this object, so the
 * screens never import this file directly.
 */
import type { UserData } from '../user'

export const dummyUser: UserData = {
  id: 'STU-0001',
  firstName: 'Rohan',
  lastName: 'Verma',
  className: 'IX',
  section: 'C',
  rollNumber: 7,
  admissionNumber: 'SPH/2021/0142',
  dateOfBirth: '2011-08-23',
  house: 'Green',
  email: 'rohan.verma@example.com',
  phone: '+91 90000 00001',
  address: '12 Station Road, Hajipur, Bihar',
  bloodGroup: 'B+',
  father: 'Rakesh Kumar',
  mother: 'Sunita Devi',
  homePhone: '+91 90000 00002',
  transport: {
    busNumber: '7',
    pickupTime: '6:00',
    stop: 'Station Road',
  },
}
