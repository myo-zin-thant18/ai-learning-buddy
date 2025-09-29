import React, { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { aiApi } from '../services/aiApi';
import type { GrammarAnalysis } from '../services/aiApi';
import { CheckCircle, AlertCircle, Loader2, BookOpen } from 'lucide-react';

const GrammarChecker: React.FC = () => {
  const [text, setText] = useState('');
  const [analysis, setAnalysis] = useState<GrammarAnalysis | null>(null);

  const analyzeGrammarMutation = useMutation({
    mutationFn: aiApi.analyzeGrammar,
    onSuccess: data => {
      setAnalysis(data);
    },
  });

  const handleAnalyze = () => {
    if (text.trim()) {
      analyzeGrammarMutation.mutate(text.trim());
    }
  };

  const handleClear = () => {
    setText('');
    setAnalysis(null);
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center gap-2 mb-4">
        <BookOpen className="h-6 w-6 text-primary-600" />
        <h2 className="text-xl font-semibold text-gray-900">AI Grammar Checker</h2>
      </div>

      <div className="space-y-4">
        {/* Text Input */}
        <div>
          <label htmlFor="grammar-text" className="block text-sm font-medium text-gray-700 mb-2">
            Enter your English text for analysis
          </label>
          <textarea
            id="grammar-text"
            rows={4}
            className="w-full p-3 border border-gray-300 rounded-md resize-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            placeholder="Type or paste your English text here..."
            value={text}
            onChange={e => setText(e.target.value)}
          />
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3">
          <button
            onClick={handleAnalyze}
            disabled={!text.trim() || analyzeGrammarMutation.isPending}
            className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {analyzeGrammarMutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <CheckCircle className="h-4 w-4" />
            )}
            {analyzeGrammarMutation.isPending ? 'Analyzing...' : 'Check Grammar'}
          </button>

          <button onClick={handleClear} className="btn-secondary">
            Clear
          </button>
        </div>

        {/* Error Message */}
        {analyzeGrammarMutation.isError && (
          <div className="flex items-center gap-2 text-red-600 bg-red-50 p-3 rounded-md">
            <AlertCircle className="h-5 w-5" />
            <span>Failed to analyze grammar. Please try again.</span>
          </div>
        )}

        {/* Analysis Results */}
        {analysis && (
          <div className="mt-6 space-y-4">
            {/* Overall Status */}
            <div
              className={`flex items-center gap-2 p-4 rounded-lg ${
                analysis.hasErrors ? 'bg-yellow-50 text-yellow-800' : 'bg-green-50 text-green-800'
              }`}
            >
              {analysis.hasErrors ? (
                <AlertCircle className="h-5 w-5" />
              ) : (
                <CheckCircle className="h-5 w-5" />
              )}
              <span className="font-medium">
                {analysis.hasErrors ? 'Grammar issues found' : 'No grammar errors detected!'}
              </span>
            </div>

            {/* Corrections */}
            {analysis.corrections.length > 0 && (
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-3">Suggested Corrections</h3>
                <div className="space-y-3">
                  {analysis.corrections.map((correction, index) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-2">
                        <div>
                          <span className="text-sm font-medium text-red-600">Original:</span>
                          <div className="text-red-800 bg-red-50 p-2 rounded mt-1">
                            {correction.original}
                          </div>
                        </div>
                        <div>
                          <span className="text-sm font-medium text-green-600">Corrected:</span>
                          <div className="text-green-800 bg-green-50 p-2 rounded mt-1">
                            {correction.corrected}
                          </div>
                        </div>
                      </div>
                      <div className="text-sm text-gray-600 border-t pt-2">
                        <span className="font-medium">Explanation:</span> {correction.explanation}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Overall Feedback */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="text-lg font-medium text-blue-900 mb-2">Feedback</h3>
              <p className="text-blue-800">{analysis.overallFeedback}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default GrammarChecker;
