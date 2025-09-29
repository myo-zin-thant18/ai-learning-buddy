import React, { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { chatApi } from '../services/api';
import { languageToCode, codeToLanguage, difficultyLevels } from '../utils/languages';
import { Send, MessageCircle, Plus } from 'lucide-react';

const ChatPage: React.FC = () => {
  const [selectedSession, setSelectedSession] = useState<string | null>(null);
  const [newMessage, setNewMessage] = useState('');
  const [newSessionData, setNewSessionData] = useState({
    topic: '',
    targetLanguage: 'English',
    difficulty: 'A1' as 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2',
    isCreating: false,
  });

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();

  // Fetch chat sessions
  const { data: sessions = [], isLoading: sessionsLoading } = useQuery({
    queryKey: ['chatSessions'],
    queryFn: chatApi.getSessions,
  });

  // Fetch messages for selected session
  const { data: messages = [], isLoading: messagesLoading } = useQuery({
    queryKey: ['chatMessages', selectedSession],
    queryFn: () => (selectedSession ? chatApi.getMessages(selectedSession) : Promise.resolve([])),
    enabled: !!selectedSession,
  });

  // Create new session mutation
  const createSessionMutation = useMutation({
    mutationFn: chatApi.createSession,
    onSuccess: newSession => {
      queryClient.invalidateQueries({ queryKey: ['chatSessions'] });
      setSelectedSession(newSession.id);
      setNewSessionData({
        topic: '',
        targetLanguage: 'English',
        difficulty: 'A1',
        isCreating: false,
      });
    },
  });

  // Send message mutation
  const sendMessageMutation = useMutation({
    mutationFn: ({ sessionId, content }: { sessionId: string; content: string }) =>
      chatApi.sendMessage(sessionId, content),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['chatMessages', selectedSession] });
      setNewMessage('');
    },
  });

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Auto-select first session if available
  useEffect(() => {
    if (sessions.length > 0 && !selectedSession) {
      setSelectedSession(sessions[0].id);
    }
  }, [sessions, selectedSession]);

  const handleCreateSession = async () => {
    if (!newSessionData.topic.trim()) return;

    createSessionMutation.mutate({
      topic: newSessionData.topic,
      language: languageToCode[newSessionData.targetLanguage as keyof typeof languageToCode],
      difficulty: newSessionData.difficulty,
    });
  };

  const handleSendMessage = async () => {
    if (!selectedSession || !newMessage.trim()) return;

    sendMessageMutation.mutate({
      sessionId: selectedSession,
      content: newMessage,
    });
  };

  const selectedSessionData = sessions.find(s => s.id === selectedSession);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">AI Chat Sessions</h1>
          <p className="mt-2 text-gray-600">
            Practice conversations with our AI tutor in your target language
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[calc(100vh-200px)]">
          {/* Sessions Sidebar */}
          <div className="lg:col-span-1 bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="p-4 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-medium text-gray-900">Sessions</h2>
                <button
                  onClick={() => setNewSessionData(prev => ({ ...prev, isCreating: true }))}
                  className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-md"
                >
                  <Plus className="h-5 w-5" />
                </button>
              </div>

              {newSessionData.isCreating && (
                <div className="mt-4 space-y-3">
                  <input
                    type="text"
                    placeholder="Topic (e.g., Restaurant conversation)"
                    className="input-field text-sm"
                    value={newSessionData.topic}
                    onChange={e => setNewSessionData(prev => ({ ...prev, topic: e.target.value }))}
                  />
                  <select
                    className="input-field text-sm"
                    value={newSessionData.targetLanguage}
                    onChange={e =>
                      setNewSessionData(prev => ({ ...prev, targetLanguage: e.target.value }))
                    }
                  >
                    <option value="English">English</option>
                  </select>
                  <select
                    className="input-field text-sm"
                    value={newSessionData.difficulty}
                    onChange={e =>
                      setNewSessionData(prev => ({
                        ...prev,
                        difficulty: e.target.value as 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2',
                      }))
                    }
                  >
                    {difficultyLevels.map(level => (
                      <option key={level.value} value={level.value}>
                        {level.label}
                      </option>
                    ))}
                  </select>
                  <div className="flex gap-2">
                    <button
                      onClick={handleCreateSession}
                      disabled={createSessionMutation.isPending}
                      className="btn-primary text-xs flex-1"
                    >
                      {createSessionMutation.isPending ? 'Creating...' : 'Create'}
                    </button>
                    <button
                      onClick={() =>
                        setNewSessionData(prev => ({ ...prev, isCreating: false, topic: '' }))
                      }
                      className="btn-secondary text-xs flex-1"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="overflow-y-auto max-h-96">
              {sessionsLoading ? (
                <div className="p-4 text-center text-gray-500">Loading sessions...</div>
              ) : sessions.length === 0 ? (
                <div className="p-4 text-center text-gray-500">
                  <MessageCircle className="h-8 w-8 mx-auto mb-2 text-gray-300" />
                  No chat sessions yet
                </div>
              ) : (
                sessions.map(session => (
                  <button
                    key={session.id}
                    onClick={() => setSelectedSession(session.id)}
                    className={`w-full text-left p-4 hover:bg-gray-50 border-b border-gray-100 ${
                      selectedSession === session.id ? 'bg-primary-50 border-primary-200' : ''
                    }`}
                  >
                    <div className="font-medium text-sm text-gray-900 truncate">
                      {session.topic}
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      {codeToLanguage[session.language]}
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Chat Area */}
          <div className="lg:col-span-3 bg-white rounded-lg shadow-sm border border-gray-200 flex flex-col">
            {selectedSession ? (
              <>
                {/* Chat Header */}
                <div className="p-4 border-b border-gray-200">
                  <h3 className="font-medium text-gray-900">{selectedSessionData?.topic}</h3>
                  <p className="text-sm text-gray-500">
                    Learning {codeToLanguage[selectedSessionData?.language || '']}
                  </p>
                </div>

                {/* Messages Area */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                  {messagesLoading ? (
                    <div className="text-center text-gray-500">Loading messages...</div>
                  ) : messages.length === 0 ? (
                    <div className="text-center text-gray-500">
                      Start the conversation! Ask a question or say hello in{' '}
                      {codeToLanguage[selectedSessionData?.language || '']}.
                    </div>
                  ) : (
                    messages.map(message => (
                      <div
                        key={message.id}
                        className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                            message.role === 'user'
                              ? 'bg-primary-600 text-white'
                              : 'bg-gray-200 text-gray-800'
                          }`}
                        >
                          {message.content}
                        </div>
                      </div>
                    ))
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Message Input */}
                <div className="p-4 border-t border-gray-200">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder={`Type your message in ${codeToLanguage[selectedSessionData?.language || '']}...`}
                      className="input-field flex-1"
                      value={newMessage}
                      onChange={e => setNewMessage(e.target.value)}
                      onKeyPress={e => e.key === 'Enter' && handleSendMessage()}
                    />
                    <button
                      onClick={handleSendMessage}
                      disabled={!newMessage.trim() || sendMessageMutation.isPending}
                      className="btn-primary px-3"
                    >
                      <Send className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center text-gray-500">
                <div className="text-center">
                  <MessageCircle className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p>Select a chat session or create a new one to start practicing</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatPage;
