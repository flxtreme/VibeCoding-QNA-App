'use client';

import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { Event } from '../models';

interface QnADB extends DBSchema {
  events: {
    key: string;
    value: Event;
    indexes: { 'by-date': number };
  };
  questions: {
    key: string;
    value: {
      id: string;
      eventId: string;
      nickname: string;
      question: string;
      createdAt: number;
    };
    indexes: { 'by-eventId': string; 'by-date': number };
  };
  admin: {
    key: string;
    value: {
      id: string;
      username: string;
      password: string;
      createdAt: number;
    };
    indexes: { 'by-username': string };
  };
}

let dbInstance: IDBPDatabase<QnADB> | null = null;

async function getDB(): Promise<IDBPDatabase<QnADB>> {
  if (dbInstance) {
    return dbInstance;
  }

  dbInstance = await openDB<QnADB>('qna-db', 1, {
    upgrade(db) {
      const eventStore = db.createObjectStore('events', {
        keyPath: 'id',
      });
      eventStore.createIndex('by-date', 'createdAt');

      const questionStore = db.createObjectStore('questions', {
        keyPath: 'id',
      });
      questionStore.createIndex('by-eventId', 'eventId');
      questionStore.createIndex('by-date', 'createdAt');

      const adminStore = db.createObjectStore('admin', {
        keyPath: 'id',
      });
      adminStore.createIndex('by-username', 'username');
    },
  });

  return dbInstance;
}

export class EventService {
  static async getAll(): Promise<Event[]> {
    const db = await getDB();
    return db.getAll('events');
  }

  static async getById(id: string): Promise<Event | undefined> {
    const db = await getDB();
    return db.get('events', id);
  }

  static async create(event: Omit<Event, 'id' | 'createdAt'>): Promise<Event> {
    const db = await getDB();
    const newEvent: Event = {
      ...event,
      id: crypto.randomUUID(),
      createdAt: Date.now(),
    };
    await db.add('events', newEvent);
    return newEvent;
  }

  static async update(id: string, updates: Partial<Event>): Promise<Event> {
    const db = await getDB();
    const event = await db.get('events', id);
    if (!event) {
      throw new Error('Event not found');
    }
    const updated = { ...event, ...updates };
    await db.put('events', updated);
    return updated;
  }

  static async delete(id: string): Promise<void> {
    const db = await getDB();
    await db.delete('events', id);
    // Also delete all questions for this event
    const questions = await db.getAllFromIndex('questions', 'by-eventId', id);
    for (const question of questions) {
      await db.delete('questions', question.id);
    }
  }
}

export class QuestionService {
  static async getAllByEventId(eventId: string) {
    const db = await getDB();
    return db.getAllFromIndex('questions', 'by-eventId', eventId);
  }

  static async create(question: {
    eventId: string;
    nickname: string;
    question: string;
  }) {
    const db = await getDB();
    const newQuestion = {
      ...question,
      id: crypto.randomUUID(),
      createdAt: Date.now(),
    };
    await db.add('questions', newQuestion);
    return newQuestion;
  }

  static async delete(id: string): Promise<void> {
    const db = await getDB();
    await db.delete('questions', id);
  }
}

export class AdminService {
  static async getByUsername(username: string) {
    const db = await getDB();
    const admins = await db.getAllFromIndex('admin', 'by-username', username);
    return admins[0];
  }

  static async create(admin: { username: string; password: string }) {
    const db = await getDB();
    const existing = await this.getByUsername(admin.username);
    if (existing) {
      throw new Error('Username already exists');
    }
    const newAdmin = {
      ...admin,
      id: crypto.randomUUID(),
      createdAt: Date.now(),
    };
    await db.add('admin', newAdmin);
    return newAdmin;
  }

  static async login(username: string, password: string): Promise<boolean> {
    const admin = await this.getByUsername(username);
    if (!admin) {
      return false;
    }
    return admin.password === password;
  }

  static async isLoggedIn(): Promise<boolean> {
    return localStorage.getItem('admin-logged-in') === 'true';
  }

  static async setLoggedIn(value: boolean): Promise<void> {
    if (value) {
      localStorage.setItem('admin-logged-in', 'true');
    } else {
      localStorage.removeItem('admin-logged-in');
    }
  }

  static async logout(): Promise<void> {
    await this.setLoggedIn(false);
  }
}

