import { User } from './User';

// Define interface for verification response
export interface VerificationResponse {
  id: string;
  name: string;
  email: string;
  role: string;
  token: string;
  allowed?: boolean;
  user?: User;
  message?: string;
}