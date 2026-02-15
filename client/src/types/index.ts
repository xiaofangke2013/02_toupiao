export interface User {
  _id: string;
  username: string;
  email: string;
  token?: string;
}

export interface Option {
  _id?: string;
  text: string;
  votes: number;
}

export interface Poll {
  _id: string;
  title: string;
  description?: string;
  options: Option[];
  creator: User | string;
  isMultiple: boolean;
  isAnonymous: boolean;
  expiresAt?: string;
  createdAt: string;
}

export interface CreatePollData {
  title: string;
  description?: string;
  options: string[];
  isMultiple: boolean;
  isAnonymous: boolean;
  expiresAt?: string;
}
