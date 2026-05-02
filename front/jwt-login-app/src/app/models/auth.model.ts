export interface LoginRequest {
  username: string;
  password: string;
}

export interface SignupRequest {
  name: string;
  surname: string;
  userEmail: string;
  password: string;
  role: string;
}

// Login returns a raw JWT string.
// Signup returns a plain string e.g. "user added successfully".
export interface DecodedToken {
  sub?: string;
  exp?: number;
  iat?: number;
  roles?: string[];
  [key: string]: unknown;
}
