import React, { useState, useEffect } from 'react';
import { Calendar, Search, Filter } from 'lucide-react';
import axios from 'axios';

const Games = () => {
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterSeason, setFilterSeason] = useState('');

  useEffect(() => {
    const fetchGames = async () => {
      try {
        const apiUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';
        const response = await axios.get(`${apiUrl}/api/games`);
        if (Array.isArray(response.data)) {
          setGames(response.data);
        } else {
          console.error('Expected array but got:', typeof response.data);
          setGames([]);
        }
      } catch (error) {
        console.error('Error fetching games:', error);
        setGames([]);
      } finally {
        setLoading(false);
      }
    };

    fetchGames();
  }, []);

  const filteredGames = (games || []).filter(game => {
    const matchesSearch = 
      game.home_team_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      game.away_team_name?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSeason = !filterSeason || game.season === parseInt(filterSeason);
    
    return matchesSearch && matchesSeason;
  });

  const seasons = [...new Set((games || []).map(game => game.season))].sort((a, b) => b - a);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-nhl-blue"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">NHL Games</h1>
          <p className="text-gray-600 mt-2">
            Explore game results, statistics, and historical data
          </p>
        </div>
        <div className="mt-4 sm:mt-0">
          <div className="flex items-center space-x-2">
            <Calendar className="w-5 h-5 text-nhl-blue" />
            <span className="text-sm text-gray-600">
              {(games || []).length} Games
            </span>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search teams..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-nhl-blue focus:border-transparent"
            />
          </div>

          {/* Season Filter */}
          <select
            value={filterSeason}
            onChange={(e) => setFilterSeason(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-nhl-blue focus:border-transparent"
          >
            <option value="">All Seasons</option>
            {seasons.map(season => (
              <option key={season} value={season}>
                {season}-{season + 1}
              </option>
            ))}
          </select>

          {/* Clear Filters */}
          <button
            onClick={() => {
              setSearchTerm('');
              setFilterSeason('');
            }}
            className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors"
          >
            Clear Filters
          </button>
        </div>
      </div>

      {/* Games List */}
      <div className="space-y-4">
        {filteredGames.map((game) => (
          <div
            key={game.game_id}
            className="bg-white rounded-lg shadow-md p-6 card-hover"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <div className="text-center flex-1">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {game.home_team_name}
                    </h3>
                    <p className="text-sm text-gray-600">
                      {game.home_team_abbr}
                    </p>
                  </div>
                  
                  <div className="mx-4 text-center">
                    <div className="text-2xl font-bold text-nhl-blue">
                      {game.home_score || 0} - {game.away_score || 0}
                    </div>
                    <div className="text-sm text-gray-500">
                      {game.game_type}
                    </div>
                  </div>
                  
                  <div className="text-center flex-1">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {game.away_team_name}
                    </h3>
                    <p className="text-sm text-gray-600">
                      {game.away_team_abbr}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between text-sm text-gray-600">
              <div>
                <span className="font-medium">Date:</span> {new Date(game.game_date).toLocaleDateString()}
              </div>
              <div>
                <span className="font-medium">Season:</span> {game.season}-{game.season + 1}
              </div>
              {game.venue && (
                <div>
                  <span className="font-medium">Venue:</span> {game.venue}
                </div>
              )}
            </div>

            <div className="mt-4 pt-4 border-t border-gray-200">
              <a
                href={`/games/${game.game_id}`}
                className="inline-flex items-center text-nhl-blue hover:text-nhl-blue/80 font-medium"
              >
                <Calendar className="w-4 h-4 mr-1" />
                View Details
              </a>
            </div>
          </div>
        ))}
      </div>

      {/* No Results */}
      {filteredGames.length === 0 && (
        <div className="text-center py-12">
          <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No games found
          </h3>
          <p className="text-gray-600">
            Try adjusting your search or filter criteria
          </p>
        </div>
      )}
    </div>
  );
};

export default Games;
