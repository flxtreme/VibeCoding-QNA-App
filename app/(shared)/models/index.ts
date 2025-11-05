export interface Event {
  id: string;
  name: string;
  date: string;
  createdAt: number;
}

export interface Question {
  id: string;
  eventId: string;
  nickname: string;
  question: string;
  createdAt: number;
}

export interface Admin {
  id: string;
  username: string;
  password: string;
  createdAt: number;
}

