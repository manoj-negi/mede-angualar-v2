export interface Users {
  profileImage: string;
  firstName: string;
  lastName: string;
  email: string;
  bu: string;
  dept: string;
  roles: string;
  lastLoginDate: string;
  active: boolean;
  userId?: number | null; // Optional user ID for editing
}
