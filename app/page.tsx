'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { EventService, AdminService } from '@/app/(shared)/services';
import { Event } from '@/app/(shared)/models';
import Section from '@/app/(shared)/components/Section';
import Button from '@/app/(shared)/components/Button';
import { useThemeToggle } from '@/app/(shared)/components/Layout';

export default function Home() {
  const router = useRouter();
  const { toggleTheme } = useThemeToggle();
  const [events, setEvents] = useState<Event[]>([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [showAddEvent, setShowAddEvent] = useState(false);
  const [newEventName, setNewEventName] = useState('');
  const [newEventDate, setNewEventDate] = useState('');
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);

  const loadEvents = async () => {
    try {
      const allEvents = await EventService.getAll();
      setEvents(allEvents.sort((a, b) => b.createdAt - a.createdAt));
    } catch (error) {
      console.error('Error loading events:', error);
    }
  };

  const checkAdminStatus = async () => {
    const loggedIn = await AdminService.isLoggedIn();
    setIsAdmin(loggedIn);
  };

  useEffect(() => {
    (async () => {
      await loadEvents();
      await checkAdminStatus();
    })();
  }, []);

  const handleCreateEvent = async () => {
    if (!newEventName || !newEventDate) return;
    try {
      await EventService.create({ name: newEventName, date: newEventDate });
      setNewEventName('');
      setNewEventDate('');
      setShowAddEvent(false);
      await loadEvents();
    } catch (error) {
      console.error('Error creating event:', error);
    }
  };

  const handleUpdateEvent = async () => {
    if (!editingEvent || !newEventName || !newEventDate) return;
    try {
      await EventService.update(editingEvent.id, {
        name: newEventName,
        date: newEventDate,
      });
      setEditingEvent(null);
      setNewEventName('');
      setNewEventDate('');
      await loadEvents();
    } catch (error) {
      console.error('Error updating event:', error);
    }
  };

  const handleDeleteEvent = async (id: string) => {
    if (!confirm('Are you sure you want to delete this event?')) return;
    try {
      await EventService.delete(id);
      await loadEvents();
    } catch (error) {
      console.error('Error deleting event:', error);
    }
  };

  const startEditEvent = (event: Event) => {
    setEditingEvent(event);
    setNewEventName(event.name);
    setNewEventDate(event.date);
    setShowAddEvent(true);
  };

  const cancelEdit = () => {
    setEditingEvent(null);
    setShowAddEvent(false);
    setNewEventName('');
    setNewEventDate('');
  };

  return (
    <Section>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Q&A Application</h1>
          <div className="flex gap-2">
            <Button variant="tertiary" onClick={toggleTheme}>
              🌙
            </Button>
            {isAdmin && (
              <>
                <Button variant="secondary" onClick={async () => {
                  await AdminService.logout();
                  setIsAdmin(false);
                }}>
                  Logout
                </Button>
                <Button variant="secondary" onClick={() => router.push('/login')}>
                  Admin
                </Button>
              </>
            )}
          </div>
        </div>

        {/* Events Section */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">Events</h2>
            {isAdmin && (
              <Button
                variant="primary"
                onClick={() => {
                  cancelEdit();
                  setShowAddEvent(true);
                }}
              >
                Add Event
              </Button>
            )}
          </div>

          {showAddEvent && (
            <div className="mb-4 p-4 bg-slate-50 dark:bg-slate-700 rounded-lg space-y-3">
              <input
                type="text"
                placeholder="Event Name"
                value={newEventName}
                onChange={(e) => setNewEventName(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              />
              <input
                type="date"
                value={newEventDate}
                onChange={(e) => setNewEventDate(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              />
              <div className="flex gap-2">
                <Button
                  variant="primary"
                  onClick={editingEvent ? handleUpdateEvent : handleCreateEvent}
                >
                  {editingEvent ? 'Update' : 'Create'}
                </Button>
                <Button variant="tertiary" onClick={cancelEdit}>
                  Cancel
                </Button>
              </div>
            </div>
          )}

          <div className="space-y-2">
            {events.length === 0 ? (
              <p className="text-slate-500 dark:text-slate-400">No events yet.</p>
            ) : (
              events.map((event) => (
                <div
                  key={event.id}
                  className="p-4 border rounded-lg cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                  onClick={() => router.push(`/event/${event.id}`)}
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="font-semibold">{event.name}</h3>
                      <p className="text-sm text-slate-500 dark:text-slate-400">
                        {new Date(event.date).toLocaleDateString()}
                      </p>
                    </div>
                    {isAdmin && (
                      <div className="flex gap-2">
                        <Button
                          variant="secondary"
                          className="min-w-16 h-8 text-xs"
                          onClick={(e) => {
                            e.stopPropagation();
                            startEditEvent(event);
                          }}
                        >
                          Edit
                        </Button>
                        <Button
                          variant="tertiary"
                          className="min-w-16 h-8 text-xs"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteEvent(event.id);
                          }}
                        >
                          Delete
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </Section>
  );
}
