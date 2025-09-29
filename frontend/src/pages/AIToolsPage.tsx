import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { aiApi } from '../services/aiApi';
import type { AIStatus } from '../services/aiApi';
import GrammarChecker from '../components/GrammarChecker';
import { Brain, Sparkles, AlertCircle, CheckCircle, MessageCircle } from 'lucide-react';

const AIToolsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'grammar' | 'tips'>('grammar');

  // Check AI service status
  const { data: aiStatus, isLoading: statusLoading } = useQuery<AIStatus>({
    queryKey: ['aiStatus'],
    queryFn: aiApi.getStatus,
  });

  if (statusLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading AI tools...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Brain className="h-8 w-8 text-primary-600" />
            <h1 className="text-3xl font-bold text-gray-900">AI Learning Tools</h1>
          </div>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Enhance your English learning with AI-powered grammar analysis, personalized tips, and
            smart feedback
          </p>
        </div>

        {/* AI Status Alert */}
        {aiStatus && (
          <div
            className={`mb-6 p-4 rounded-lg border ${
              aiStatus.aiEnabled
                ? 'bg-green-50 border-green-200 text-green-800'
                : 'bg-yellow-50 border-yellow-200 text-yellow-800'
            }`}
          >
            <div className="flex items-center gap-2">
              {aiStatus.aiEnabled ? (
                <CheckCircle className="h-5 w-5" />
              ) : (
                <AlertCircle className="h-5 w-5" />
              )}
              <span className="font-medium">
                {aiStatus.aiEnabled
                  ? 'AI tools are enabled and ready to use!'
                  : 'AI tools are in demo mode - add your OpenAI API key for full functionality'}
              </span>
            </div>
          </div>
        )}

        {/* Tab Navigation */}
        <div className="flex border-b border-gray-200 mb-6">
          <button
            onClick={() => setActiveTab('grammar')}
            className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'grammar'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4" />
              Grammar Checker
            </div>
          </button>
          <button
            onClick={() => setActiveTab('tips')}
            className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'tips'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <div className="flex items-center gap-2">
              <Brain className="h-4 w-4" />
              Learning Tips
            </div>
          </button>
        </div>

        {/* Tab Content */}
        <div className="space-y-6">
          {activeTab === 'grammar' && <GrammarChecker />}

          {activeTab === 'tips' && (
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center gap-2 mb-4">
                <Brain className="h-6 w-6 text-primary-600" />
                <h2 className="text-xl font-semibold text-gray-900">Personalized Learning Tips</h2>
              </div>
              <div className="text-center py-12 text-gray-500">
                <Brain className="h-16 w-16 mx-auto mb-4 opacity-50" />
                <p className="text-lg mb-2">Coming Soon!</p>
                <p>Personalized learning recommendations based on your progress</p>
              </div>
            </div>
          )}
        </div>

        {/* Feature Cards */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="flex items-center gap-3 mb-3">
              <Sparkles className="h-6 w-6 text-blue-500" />
              <h3 className="font-semibold text-gray-900">Smart Corrections</h3>
            </div>
            <p className="text-gray-600 text-sm">
              Get instant feedback on your grammar with detailed explanations for every correction.
            </p>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="flex items-center gap-3 mb-3">
              <Brain className="h-6 w-6 text-green-500" />
              <h3 className="font-semibold text-gray-900">Personalized Tips</h3>
            </div>
            <p className="text-gray-600 text-sm">
              Receive tailored learning suggestions based on your current level and progress.
            </p>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="flex items-center gap-3 mb-3">
              <MessageCircle className="h-6 w-6 text-purple-500" />
              <h3 className="font-semibold text-gray-900">Smart Conversations</h3>
            </div>
            <p className="text-gray-600 text-sm">
              Practice with AI tutors that adapt to your skill level and learning goals.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIToolsPage;
