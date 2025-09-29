import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { MessageCircle, Brain, User, Trophy } from 'lucide-react';

const DashboardPage: React.FC = () => {
  const { user } = useAuth();

  const features = [
    {
      title: 'AI Chat Sessions',
      description: 'Practice conversations with our AI tutor in your target language',
      icon: MessageCircle,
      link: '/chat',
      color: 'bg-blue-500',
    },
    {
      title: 'Generate Quizzes',
      description: 'Create personalized quizzes to test your knowledge',
      icon: Brain,
      link: '/quiz',
      color: 'bg-green-500',
    },
    {
      title: 'View Progress',
      description: 'Track your quiz attempts and learning progress',
      icon: Trophy,
      link: '/progress',
      color: 'bg-purple-500',
    },
    {
      title: 'Profile Settings',
      description: 'Manage your learning preferences and goals',
      icon: User,
      link: '/profile',
      color: 'bg-orange-500',
    },
  ];

  return (
    <div className="min-h-screen">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Welcome back, {user?.name}!</h1>
          <p className="mt-2 text-gray-600">Ready to continue your language learning journey?</p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg-grid-cols-2">
          {features.map(feature => {
            const Icon = feature.icon;
            return (
              <Link
                key={feature.title}
                to={feature.link}
                className="relative group bg-white p-6 focus-within:ring-2 focus-within:ring-inset focus-within:ring-primary-500 rounded-lg shadow-sm hover:shadow-md transition-shadow duration-200"
              >
                <div>
                  <span
                    className={`${feature.color} rounded-lg inline-flex p-3 text-white ring-4 ring-white`}
                  >
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </span>
                </div>
                <div className="mt-4">
                  <h3 className="text-lg font-medium text-gray-900">
                    <span className="absolute inset-0" aria-hidden="true" />
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-sm text-gray-500">{feature.description}</p>
                </div>
                <span
                  className="pointer-events-none absolute top-6 right-6 text-gray-300 group-hover:text-gray-400"
                  aria-hidden="true"
                >
                  <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M20 4h1a1 1 0 00-1-1v1zm-1 12a1 1 0 102 0h-2zM8 3a1 1 0 000 2V3zM3.293 19.293a1 1 0 101.414 1.414l-1.414-1.414zM19 4v12h2V4h-2zm1-1H8v2h12V3zm-.707.293l-16 16 1.414 1.414 16-16-1.414-1.414z" />
                  </svg>
                </span>
              </Link>
            );
          })}
        </div>

        <div className="mt-12 bg-white shadow-sm rounded-lg p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Stats</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-sm font-medium text-gray-500">Chat Sessions</p>
              <p className="text-2xl font-semibold text-gray-900">-</p>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-sm font-medium text-gray-500">Quizzes Completed</p>
              <p className="text-2xl font-semibold text-gray-900">-</p>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-sm font-medium text-gray-500">Average Score</p>
              <p className="text-2xl font-semibold text-gray-900">-</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
