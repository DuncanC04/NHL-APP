import React, { useState } from 'react';
import { TrendingUp, Target, BarChart3, Zap } from 'lucide-react';
import axios from 'axios';

const Predictions = () => {
  const [predictionType, setPredictionType] = useState('game_outcome');
  const [inputData, setInputData] = useState({});
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);

  const predictionTypes = [
    {
      id: 'game_outcome',
      name: 'Game Outcome',
      description: 'Predict the winner of a game',
      icon: Target,
      fields: [
        { name: 'home_team_id', label: 'Home Team ID', type: 'number' },
        { name: 'away_team_id', label: 'Away Team ID', type: 'number' },
        { name: 'home_team_rank', label: 'Home Team Rank', type: 'number' },
        { name: 'away_team_rank', label: 'Away Team Rank', type: 'number' },
        { name: 'home_team_form', label: 'Home Team Form', type: 'number' },
        { name: 'away_team_form', label: 'Away Team Form', type: 'number' }
      ]
    },
    {
      id: 'player_performance',
      name: 'Player Performance',
      description: 'Predict player statistics',
      icon: TrendingUp,
      fields: [
        { name: 'player_id', label: 'Player ID', type: 'number' },
        { name: 'games_played', label: 'Games Played', type: 'number' },
        { name: 'avg_goals', label: 'Average Goals', type: 'number' },
        { name: 'avg_assists', label: 'Average Assists', type: 'number' },
        { name: 'recent_form', label: 'Recent Form', type: 'number' }
      ]
    },
    {
      id: 'team_standings',
      name: 'Team Standings',
      description: 'Predict final team standings',
      icon: BarChart3,
      fields: [
        { name: 'team_id', label: 'Team ID', type: 'number' },
        { name: 'current_points', label: 'Current Points', type: 'number' },
        { name: 'games_remaining', label: 'Games Remaining', type: 'number' },
        { name: 'avg_points_per_game', label: 'Avg Points per Game', type: 'number' }
      ]
    }
  ];

  const handleInputChange = (field, value) => {
    setInputData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const response = await axios.post('http://localhost:8000/predict', {
        model_type: predictionType,
        input_data: inputData
      });
      
      setPrediction(response.data);
    } catch (error) {
      console.error('Error making prediction:', error);
      setPrediction({ error: 'Failed to make prediction' });
    } finally {
      setLoading(false);
    }
  };

  const selectedType = predictionTypes.find(type => type.id === predictionType);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">
          NHL Predictions
        </h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
          Use machine learning models to predict game outcomes, player performance, and team standings
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Prediction Form */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Make a Prediction
          </h2>

          {/* Prediction Type Selection */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Prediction Type
            </label>
            <div className="grid grid-cols-1 gap-3">
              {predictionTypes.map((type) => {
                const Icon = type.icon;
                return (
                  <button
                    key={type.id}
                    onClick={() => setPredictionType(type.id)}
                    className={`flex items-center p-4 rounded-lg border-2 transition-colors ${
                      predictionType === type.id
                        ? 'border-nhl-blue bg-nhl-blue/5'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <Icon className="w-5 h-5 mr-3 text-nhl-blue" />
                    <div className="text-left">
                      <div className="font-medium text-gray-900">
                        {type.name}
                      </div>
                      <div className="text-sm text-gray-600">
                        {type.description}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Input Form */}
          {selectedType && (
            <form onSubmit={handleSubmit} className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900">
                Input Parameters
              </h3>
              
              {selectedType.fields.map((field) => (
                <div key={field.name}>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {field.label}
                  </label>
                  <input
                    type={field.type}
                    value={inputData[field.name] || ''}
                    onChange={(e) => handleInputChange(field.name, e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-nhl-blue focus:border-transparent"
                    placeholder={`Enter ${field.label.toLowerCase()}`}
                  />
                </div>
              ))}

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center px-4 py-2 bg-nhl-blue text-white rounded-md hover:bg-nhl-blue/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {loading ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                ) : (
                  <Zap className="w-4 h-4 mr-2" />
                )}
                {loading ? 'Making Prediction...' : 'Make Prediction'}
              </button>
            </form>
          )}
        </div>

        {/* Prediction Results */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Prediction Results
          </h2>

          {prediction ? (
            <div className="space-y-4">
              {prediction.error ? (
                <div className="bg-red-50 border border-red-200 rounded-md p-4">
                  <div className="flex">
                    <div className="flex-shrink-0">
                      <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <div className="ml-3">
                      <h3 className="text-sm font-medium text-red-800">
                        Prediction Error
                      </h3>
                      <div className="mt-2 text-sm text-red-700">
                        {prediction.error}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="bg-green-50 border border-green-200 rounded-md p-4">
                    <div className="flex">
                      <div className="flex-shrink-0">
                        <svg className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                      </div>
                      <div className="ml-3">
                        <h3 className="text-sm font-medium text-green-800">
                          Prediction Successful
                        </h3>
                        <div className="mt-2 text-sm text-green-700">
                          Model: {prediction.model_type}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gray-50 rounded-md p-4">
                    <h4 className="font-medium text-gray-900 mb-2">Results:</h4>
                    <pre className="text-sm text-gray-700 whitespace-pre-wrap">
                      {JSON.stringify(prediction.prediction, null, 2)}
                    </pre>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-8">
              <TrendingUp className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No prediction yet
              </h3>
              <p className="text-gray-600">
                Fill out the form and click "Make Prediction" to get started
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Predictions;
