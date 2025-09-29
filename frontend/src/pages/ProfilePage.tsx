import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { profileApi } from '../services/api';
import { User, Save, Globe, Target, Clock, Palette } from 'lucide-react';

const ProfilePage: React.FC = () => {
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);

  // Fetch profile data
  const { data: profile, isLoading } = useQuery({
    queryKey: ['profile'],
    queryFn: profileApi.getProfile,
  });

  // Form state
  const [formData, setFormData] = useState({
    nativeLanguage: profile?.nativeLanguage || '',
    targetLanguages: profile?.targetLanguages || [],
    proficiencyLevel: profile?.proficiencyLevel || '',
    learningGoals: profile?.learningGoals || [],
    dailyGoalMinutes: profile?.dailyGoalMinutes || 30,
    timezone: profile?.timezone || '',
  });

  // Update profile mutation
  const updateProfileMutation = useMutation({
    mutationFn: profileApi.updateProfile,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      setIsEditing(false);
    },
  });

  // Update form data when profile loads
  React.useEffect(() => {
    if (profile) {
      setFormData({
        nativeLanguage: profile.nativeLanguage || '',
        targetLanguages: profile.targetLanguages || [],
        proficiencyLevel: profile.proficiencyLevel || '',
        learningGoals: profile.learningGoals || [],
        dailyGoalMinutes: profile.dailyGoalMinutes || 30,
        timezone: profile.timezone || '',
      });
    }
  }, [profile]);

  const handleSave = () => {
    updateProfileMutation.mutate(formData);
  };

  const handleCancel = () => {
    if (profile) {
      setFormData({
        nativeLanguage: profile.nativeLanguage || '',
        targetLanguages: profile.targetLanguages || [],
        proficiencyLevel: profile.proficiencyLevel || '',
        learningGoals: profile.learningGoals || [],
        dailyGoalMinutes: profile.dailyGoalMinutes || 30,
        timezone: profile.timezone || '',
      });
    }
    setIsEditing(false);
  };

  const handleTargetLanguageToggle = (language: string) => {
    setFormData(prev => ({
      ...prev,
      targetLanguages: prev.targetLanguages.includes(language)
        ? prev.targetLanguages.filter(l => l !== language)
        : [...prev.targetLanguages, language],
    }));
  };

  const handleGoalToggle = (goal: string) => {
    setFormData(prev => ({
      ...prev,
      learningGoals: prev.learningGoals.includes(goal)
        ? prev.learningGoals.filter(g => g !== goal)
        : [...prev.learningGoals, goal],
    }));
  };

  const availableLanguages = [
    'Spanish',
    'French',
    'German',
    'Italian',
    'Portuguese',
    'Japanese',
    'Korean',
    'Chinese',
    'Russian',
    'Arabic',
  ];

  const availableGoals = [
    'Conversational fluency',
    'Business communication',
    'Travel preparation',
    'Academic study',
    'Cultural understanding',
    'Professional development',
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Learning Profile</h1>
          <p className="mt-2 text-gray-600">Customize your language learning experience</p>
        </div>

        <div className="bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-medium text-gray-900 flex items-center">
                <User className="h-5 w-5 mr-2" />
                Profile Settings
              </h2>
              {!isEditing ? (
                <button onClick={() => setIsEditing(true)} className="btn-primary text-sm">
                  <Palette className="h-4 w-4 mr-2" />
                  Edit Profile
                </button>
              ) : (
                <div className="flex gap-2">
                  <button
                    onClick={handleSave}
                    disabled={updateProfileMutation.isPending}
                    className="btn-primary text-sm"
                  >
                    <Save className="h-4 w-4 mr-2" />
                    {updateProfileMutation.isPending ? 'Saving...' : 'Save'}
                  </button>
                  <button onClick={handleCancel} className="btn-secondary text-sm">
                    Cancel
                  </button>
                </div>
              )}
            </div>

            <div className="space-y-6">
              {/* Native Language */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                  <Globe className="h-4 w-4 mr-2" />
                  Native Language
                </label>
                {isEditing ? (
                  <select
                    className="input-field max-w-xs"
                    value={formData.nativeLanguage}
                    onChange={e =>
                      setFormData(prev => ({ ...prev, nativeLanguage: e.target.value }))
                    }
                  >
                    <option value="">Select your native language</option>
                    <option value="English">English</option>
                    <option value="Spanish">Spanish</option>
                    <option value="French">French</option>
                    <option value="German">German</option>
                    <option value="Chinese">Chinese</option>
                    <option value="Japanese">Japanese</option>
                    <option value="Korean">Korean</option>
                    <option value="Arabic">Arabic</option>
                    <option value="Russian">Russian</option>
                    <option value="Portuguese">Portuguese</option>
                    <option value="Italian">Italian</option>
                    <option value="Other">Other</option>
                  </select>
                ) : (
                  <p className="text-gray-900">{formData.nativeLanguage || 'Not set'}</p>
                )}
              </div>

              {/* Target Languages */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Target Languages
                </label>
                {isEditing ? (
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {availableLanguages.map(language => (
                      <label key={language} className="flex items-center">
                        <input
                          type="checkbox"
                          checked={formData.targetLanguages.includes(language)}
                          onChange={() => handleTargetLanguageToggle(language)}
                          className="mr-2 text-primary-600 focus:ring-primary-500"
                        />
                        <span className="text-sm text-gray-700">{language}</span>
                      </label>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {formData.targetLanguages.length > 0 ? (
                      formData.targetLanguages.map(language => (
                        <span
                          key={language}
                          className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-100 text-primary-800"
                        >
                          {language}
                        </span>
                      ))
                    ) : (
                      <p className="text-gray-500">No target languages selected</p>
                    )}
                  </div>
                )}
              </div>

              {/* Proficiency Level */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Current Proficiency Level
                </label>
                {isEditing ? (
                  <select
                    className="input-field max-w-xs"
                    value={formData.proficiencyLevel}
                    onChange={e =>
                      setFormData(prev => ({ ...prev, proficiencyLevel: e.target.value }))
                    }
                  >
                    <option value="">Select proficiency level</option>
                    <option value="Beginner">Beginner</option>
                    <option value="Elementary">Elementary</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Upper-Intermediate">Upper-Intermediate</option>
                    <option value="Advanced">Advanced</option>
                    <option value="Proficient">Proficient</option>
                  </select>
                ) : (
                  <p className="text-gray-900">{formData.proficiencyLevel || 'Not set'}</p>
                )}
              </div>

              {/* Learning Goals */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                  <Target className="h-4 w-4 mr-2" />
                  Learning Goals
                </label>
                {isEditing ? (
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {availableGoals.map(goal => (
                      <label key={goal} className="flex items-center">
                        <input
                          type="checkbox"
                          checked={formData.learningGoals.includes(goal)}
                          onChange={() => handleGoalToggle(goal)}
                          className="mr-2 text-primary-600 focus:ring-primary-500"
                        />
                        <span className="text-sm text-gray-700">{goal}</span>
                      </label>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {formData.learningGoals.length > 0 ? (
                      formData.learningGoals.map(goal => (
                        <span
                          key={goal}
                          className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800"
                        >
                          {goal}
                        </span>
                      ))
                    ) : (
                      <p className="text-gray-500">No learning goals selected</p>
                    )}
                  </div>
                )}
              </div>

              {/* Daily Goal */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                  <Clock className="h-4 w-4 mr-2" />
                  Daily Learning Goal
                </label>
                {isEditing ? (
                  <div className="flex items-center gap-2">
                    <input
                      type="range"
                      min="10"
                      max="120"
                      step="10"
                      value={formData.dailyGoalMinutes}
                      onChange={e =>
                        setFormData(prev => ({
                          ...prev,
                          dailyGoalMinutes: parseInt(e.target.value),
                        }))
                      }
                      className="flex-1 max-w-xs"
                    />
                    <span className="text-sm text-gray-900 min-w-0">
                      {formData.dailyGoalMinutes} minutes
                    </span>
                  </div>
                ) : (
                  <p className="text-gray-900">{formData.dailyGoalMinutes} minutes per day</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
