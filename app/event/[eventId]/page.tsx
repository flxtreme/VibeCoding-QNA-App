'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { EventService, QuestionService, AdminService } from '@/app/(shared)/services';
import { Event, Question } from '@/app/(shared)/models';
import Section from '@/app/(shared)/components/Section';
import Button from '@/app/(shared)/components/Button';
import { useThemeToggle } from '@/app/(shared)/components/Layout';
import { cn } from '@/lib/utils';

export default function EventPage() {
  const router = useRouter();
  const params = useParams();
  const eventId = params.eventId as string;
  const { toggleTheme } = useThemeToggle();
  const [event, setEvent] = useState<Event | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [mode, setMode] = useState<'default' | 'presentation'>('default');
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [selectedQuestionIndex, setSelectedQuestionIndex] = useState<number | null>(null);
  const [showAddQuestion, setShowAddQuestion] = useState(false);
  const [newQuestionNickname, setNewQuestionNickname] = useState('');
  const [newQuestion, setNewQuestion] = useState('');

  const loadEvent = async () => {
    try {
      const eventData = await EventService.getById(eventId);
      if (!eventData) {
        router.push('/');
        return;
      }
      setEvent(eventData);
    } catch (error) {
      console.error('Error loading event:', error);
      router.push('/');
    }
  };

  const loadQuestions = async () => {
    try {
      const eventQuestions = await QuestionService.getAllByEventId(eventId);
      setQuestions(eventQuestions.sort((a, b) => b.createdAt - a.createdAt));
    } catch (error) {
      console.error('Error loading questions:', error);
    }
  };

  const checkAdminStatus = async () => {
    const loggedIn = await AdminService.isLoggedIn();
    setIsAdmin(loggedIn);
  };

  useEffect(() => {
    (async () => {
      await loadEvent();
      await loadQuestions();
      await checkAdminStatus();
    })();
  }, [eventId]);

  useEffect(() => {
    if (isFullScreen) {
      document.documentElement.requestFullscreen?.();
    } else {
      if (document.fullscreenElement) {
        document.exitFullscreen();
      }
      setSelectedQuestionIndex(null);
    }
  }, [isFullScreen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isFullScreen || selectedQuestionIndex === null) return;
      
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        handlePrev();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        setIsFullScreen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFullScreen, selectedQuestionIndex, questions.length]);

  const handleSubmitQuestion = async () => {
    if (!newQuestionNickname || !newQuestion) return;
    try {
      await QuestionService.create({
        eventId,
        nickname: newQuestionNickname,
        question: newQuestion,
      });
      setNewQuestionNickname('');
      setNewQuestion('');
      setShowAddQuestion(false);
      await loadQuestions();
    } catch (error) {
      console.error('Error submitting question:', error);
    }
  };

  const handleDeleteQuestion = async (id: string) => {
    if (!confirm('Are you sure you want to delete this question?')) return;
    try {
      await QuestionService.delete(id);
      await loadQuestions();
      if (selectedQuestionIndex !== null && questions.length > 0) {
        const newIndex = Math.min(selectedQuestionIndex, questions.length - 2);
        setSelectedQuestionIndex(newIndex >= 0 ? newIndex : null);
      }
    } catch (error) {
      console.error('Error deleting question:', error);
    }
  };

  const handleQuestionClick = (index: number) => {
    if (mode === 'default') {
      setSelectedQuestionIndex(index);
      setIsFullScreen(true);
    }
  };

  const handleNext = () => {
    if (selectedQuestionIndex !== null && questions.length > 0) {
      setSelectedQuestionIndex((prev) => 
        prev !== null ? (prev + 1) % questions.length : 0
      );
    }
  };

  const handlePrev = () => {
    if (selectedQuestionIndex !== null && questions.length > 0) {
      setSelectedQuestionIndex((prev) => 
        prev !== null ? (prev - 1 + questions.length) % questions.length : 0
      );
    }
  };

  const openFullScreen = () => {
    setSelectedQuestionIndex(questions.length > 0 ? 0 : null);
    setIsFullScreen(true);
  };

  // Fullscreen slider view
  if (isFullScreen && (mode === 'presentation' || selectedQuestionIndex !== null)) {
    const currentIndex = selectedQuestionIndex !== null ? selectedQuestionIndex : 0;
    const currentQuestion = questions[currentIndex];

    return (
      <div className="fixed inset-0 bg-slate-900 text-white z-50 flex flex-col">
        <div className="flex justify-between items-center p-4 border-b border-slate-700">
          <div className="flex items-center gap-4">
            <h1 className="text-2xl font-bold">{event?.name || 'Event'}</h1>
            <span className="text-sm text-slate-400">
              {currentIndex + 1} / {questions.length}
            </span>
          </div>
          <div className="flex gap-2">
            {questions.length > 1 && (
              <>
                <Button variant="secondary" onClick={handlePrev} className="min-w-20">
                  ← Prev
                </Button>
                <Button variant="secondary" onClick={handleNext} className="min-w-20">
                  Next →
                </Button>
              </>
            )}
            <Button variant="secondary" onClick={() => setIsFullScreen(false)}>
              Exit
            </Button>
          </div>
        </div>
        <div className="flex-1 flex items-center justify-center p-8">
          {currentQuestion ? (
            <div className="max-w-4xl w-full">
              <div className="bg-slate-800 p-8 rounded-lg border border-slate-700">
                <div className="flex justify-between items-start mb-4">
                  <span className="text-2xl font-bold text-red-500">
                    Q{currentIndex + 1}
                  </span>
                  {isAdmin && (
                    <Button
                      variant="tertiary"
                      className="min-w-16 h-8 text-xs"
                      onClick={() => handleDeleteQuestion(currentQuestion.id)}
                    >
                      Delete
                    </Button>
                  )}
                </div>
                <p className="text-2xl mb-4">{currentQuestion.question}</p>
                <p className="text-sm text-slate-400">— {currentQuestion.nickname}</p>
              </div>
            </div>
          ) : (
            <div className="text-center text-slate-400">
              No questions yet. Be the first to ask!
            </div>
          )}
        </div>
      </div>
    );
  }

  // Main view
  return (
    <Section>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-4">
            <Button variant="tertiary" onClick={() => router.push('/')}>
              ← Back
            </Button>
            <h1 className="text-3xl font-bold">{event?.name || 'Loading...'}</h1>
          </div>
          <div className="flex gap-2">
            <Button variant="tertiary" onClick={toggleTheme}>
              🌙
            </Button>
            {isAdmin && (
              <Button variant="secondary" onClick={async () => {
                await AdminService.logout();
                setIsAdmin(false);
              }}>
                Logout
              </Button>
            )}
          </div>
        </div>

        {/* Mode Toggle */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">Questions</h2>
            <div className="flex gap-2">
              <Button
                variant={mode === 'default' ? 'primary' : 'secondary'}
                onClick={() => setMode('default')}
              >
                Default
              </Button>
              <Button
                variant={mode === 'presentation' ? 'primary' : 'secondary'}
                onClick={() => setMode('presentation')}
              >
                Presentation
              </Button>
              {mode === 'presentation' && (
                <Button variant="primary" onClick={openFullScreen}>
                  Full Screen
                </Button>
              )}
              <Button variant="primary" onClick={() => setShowAddQuestion(true)}>
                Add Question
              </Button>
            </div>
          </div>

          {showAddQuestion && (
            <div className="mb-4 p-4 bg-slate-50 dark:bg-slate-700 rounded-lg space-y-3">
              <input
                type="text"
                placeholder="Your Nickname"
                value={newQuestionNickname}
                onChange={(e) => setNewQuestionNickname(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              />
              <textarea
                placeholder="Your Question"
                value={newQuestion}
                onChange={(e) => setNewQuestion(e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              />
              <div className="flex gap-2">
                <Button variant="primary" onClick={handleSubmitQuestion}>
                  Submit
                </Button>
                <Button variant="tertiary" onClick={() => {
                  setShowAddQuestion(false);
                  setNewQuestionNickname('');
                  setNewQuestion('');
                }}>
                  Cancel
                </Button>
              </div>
            </div>
          )}

          {/* Questions List */}
          {mode === 'default' ? (
            <div className="space-y-3">
              {questions.length === 0 ? (
                <p className="text-slate-500 dark:text-slate-400">
                  No questions yet. Be the first to ask!
                </p>
              ) : (
                questions.map((q, index) => (
                  <div
                    key={q.id}
                    className="p-4 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                    onClick={() => handleQuestionClick(index)}
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-sm font-semibold text-red-500">
                            Q{index + 1}
                          </span>
                          <span className="text-sm text-slate-500 dark:text-slate-400">
                            {q.nickname}
                          </span>
                        </div>
                        <p>{q.question}</p>
                      </div>
                      {isAdmin && (
                        <Button
                          variant="tertiary"
                          className="min-w-16 h-8 text-xs ml-4"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteQuestion(q.id);
                          }}
                        >
                          Delete
                        </Button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {questions.length === 0 ? (
                <p className="text-slate-500 dark:text-slate-400">
                  No questions yet. Be the first to ask!
                </p>
              ) : (
                questions.map((q, index) => (
                  <div
                    key={q.id}
                    className="p-6 border-2 border-red-500 rounded-lg bg-red-50 dark:bg-red-900/20"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-xl font-bold text-red-500">
                        Q{index + 1}
                      </span>
                      {isAdmin && (
                        <Button
                          variant="tertiary"
                          className="min-w-16 h-8 text-xs"
                          onClick={() => handleDeleteQuestion(q.id)}
                        >
                          Delete
                        </Button>
                      )}
                    </div>
                    <p className="text-lg mb-2">{q.question}</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      — {q.nickname}
                    </p>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </Section>
  );
}

