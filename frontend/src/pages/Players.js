import React, { useState, useEffect } from 'react';
import { Search, User, Filter } from 'lucide-react';
import axios from 'axios';

const Players = () => {
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterPosition, setFilterPosition] = useState('');
  const [filterTeam, setFilterTeam] = useState('');

  useEffect(() => {
    const fetchPlayers = async () => {
      try {
        const apiUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';
        const response = await axios.get(`${apiUrl}/api/players?limit=100`);
        if (Array.isArray(response.data)) {
          setPlayers(response.data);
        } else {
          console.error('Expected array but got:', typeof response.data);
          setPlayers([]);
        }
      } catch (error) {
        console.error('Error fetching players:', error);
        setPlayers([]);
      } finally {
        setLoading(false);
      }
    };

    fetchPlayers();
  }, []);

  const filteredPlayers = (players || []).filter(player => {
    const matchesSearch = player.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         player.team_name?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesPosition = !filterPosition || player.position === filterPosition;
    const matchesTeam = !filterTeam || player.team_id === parseInt(filterTeam);
    
    return matchesSearch && matchesPosition && matchesTeam;
  });

  const positions = [...new Set((players || []).map(player => player.position).filter(Boolean))];
  const teams = [...new Set((players || []).map(player => ({ id: player.team_id, name: player.team_name })).filter(team => team.name))];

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
          <h1 className="text-3xl font-bold text-gray-900">NHL Players</h1>
          <p className="text-gray-600 mt-2">
            Explore player statistics, performance, and career data
          </p>
        </div>
        <div className="mt-4 sm:mt-0">
          <div className="flex items-center space-x-2">
            <User className="w-5 h-5 text-nhl-blue" />
            <span className="text-sm text-gray-600">
              {(players || []).length} Players
            </span>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search players..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-nhl-blue focus:border-transparent"
            />
          </div>

          {/* Position Filter */}
          <select
            value={filterPosition}
            onChange={(e) => setFilterPosition(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-nhl-blue focus:border-transparent"
          >
            <option value="">All Positions</option>
            {positions.map(position => (
              <option key={position} value={position}>
                {position}
              </option>
            ))}
          </select>

          {/* Team Filter */}
          <select
            value={filterTeam}
            onChange={(e) => setFilterTeam(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-nhl-blue focus:border-transparent"
          >
            <option value="">All Teams</option>
            {teams.map(team => (
              <option key={team.id} value={team.id}>
                {team.name}
              </option>
            ))}
          </select>

          {/* Clear Filters */}
          <button
            onClick={() => {
              setSearchTerm('');
              setFilterPosition('');
              setFilterTeam('');
            }}
            className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors"
          >
            Clear Filters
          </button>
        </div>
      </div>

      {/* Players Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredPlayers.map((player) => (
          <div
            key={player.player_id}
            className="bg-white rounded-lg shadow-md p-6 card-hover"
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-xl font-semibold text-gray-900">
                  {player.name}
                </h3>
                <p className="text-gray-600">{player.team_name || 'Free Agent'}</p>
              </div>
              <div className="text-right">
                <span className="inline-block px-2 py-1 text-xs font-semibold bg-nhl-blue text-white rounded">
                  {player.position || 'N/A'}
                </span>
              </div>
            </div>

            <div className="space-y-2">
              {player.jersey_number && (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Jersey:</span>
                  <span className="font-medium">#{player.jersey_number}</span>
                </div>
              )}
              {player.height && (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Height:</span>
                  <span className="font-medium">{player.height}</span>
                </div>
              )}
              {player.weight && (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Weight:</span>
                  <span className="font-medium">{player.weight} lbs</span>
                </div>
              )}
              {player.nationality && (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Nationality:</span>
                  <span className="font-medium">{player.nationality}</span>
                </div>
              )}
            </div>

            <div className="mt-4 pt-4 border-t border-gray-200">
              <a
                href={`/players/${player.player_id}`}
                className="inline-flex items-center text-nhl-blue hover:text-nhl-blue/80 font-medium"
              >
                <User className="w-4 h-4 mr-1" />
                View Stats
              </a>
            </div>
          </div>
        ))}
      </div>

      {/* No Results */}
      {filteredPlayers.length === 0 && (
        <div className="text-center py-12">
          <User className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No players found
          </h3>
          <p className="text-gray-600">
            Try adjusting your search or filter criteria
          </p>
        </div>
      )}
    </div>
  );
};

export default Players;
