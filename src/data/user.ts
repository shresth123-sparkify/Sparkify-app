import { dummyUser } from './dummy/user'

/** Everything the app knows about the signed-in student. */
export type UserData = {
  id: string
  firstName: string
  lastName: string
  /** e.g. "IX" */
  className: string
  /** e.g. "B" */
  section: string
  rollNumber: number
  admissionNumber: string
  /** ISO date, YYYY-MM-DD */
  dateOfBirth: string
  house?: string
  email?: string
  phone?: string
  address?: string
  /** e.g. "B+". Leave out when the school hasn't recorded it. */
  bloodGroup?: string
  /** Parents' names, as the school has them. Either may be missing. */
  father?: string
  mother?: string
  /** The family's number, which Profile can call. */
  homePhone: string
  /** Leave out for students who don't take the school bus. */
  transport?: {
    busNumber: string
    pickupTime: string
    stop: string
  }
}

/**
 * Returns the signed-in student's data.
 *
 * Today it reads the dummy file. When the school API exists, only this
 * function changes (it will become `async` and fetch); screens keep calling it.
 */
export function getUserData(): UserData {
  return dummyUser
}

/** "Aarav Kumar" → "AK", for the avatar. */
export function getInitials(user: Pick<UserData, 'firstName' | 'lastName'>): string {
  return `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase()
}

/** "IX" + "B" → "IX-B" */
export function getClassLabel(user: Pick<UserData, 'className' | 'section'>): string {
  return `${user.className}-${user.section}`
}
