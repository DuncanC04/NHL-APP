import React, { useState, useEffect } from 'react';
import { Search, Filter, Trophy, Users } from 'lucide-react';
import axios from 'axios';

const Teams = () => {
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterConference, setFilterConference] = useState('');
  const [filterDivision, setFilterDivision] = useState('');

  useEffect(() => {
    const fetchTeams = async () => {
      try {
        const apiUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';
        const response = await axios.get(`${apiUrl}/api/teams`);
        if (Array.isArray(response.data)) {
          setTeams(response.data);
        } else {
          console.error('Expected array but got:', typeof response.data);
          setTeams([]);
        }
      } catch (error) {
        console.error('Error fetching teams:', error);
        setTeams([]);
      } finally {
        setLoading(false);
      }
    };

    fetchTeams();
  }, []);

  const filteredTeams = (teams || []).filter(team => {
    const matchesSearch = team.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         team.abbreviation.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesConference = !filterConference || team.conference === filterConference;
    const matchesDivision = !filterDivision || team.division === filterDivision;
    
    return matchesSearch && matchesConference && matchesDivision;
  });

  const conferences = [...new Set((teams || []).map(team => team.conference))];
  const divisions = [...new Set((teams || []).map(team => team.division))];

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
          <h1 className="text-3xl font-bold text-gray-900">NHL Teams</h1>
          <p className="text-gray-600 mt-2">
            Explore team statistics, performance, and analytics
          </p>
        </div>
        <div className="mt-4 sm:mt-0">
          <div className="flex items-center space-x-2">
            <Trophy className="w-5 h-5 text-nhl-gold" />
            <span className="text-sm text-gray-600">
              {(teams || []).length} Teams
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
              placeholder="Search teams..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-nhl-blue focus:border-transparent"
            />
          </div>

          {/* Conference Filter */}
          <select
            value={filterConference}
            onChange={(e) => setFilterConference(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-nhl-blue focus:border-transparent"
          >
            <option value="">All Conferences</option>
            {conferences.map(conference => (
              <option key={conference} value={conference}>
                {conference}
              </option>
            ))}
          </select>

          {/* Division Filter */}
          <select
            value={filterDivision}
            onChange={(e) => setFilterDivision(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-nhl-blue focus:border-transparent"
          >
            <option value="">All Divisions</option>
            {divisions.map(division => (
              <option key={division} value={division}>
                {division}
              </option>
            ))}
          </select>

          {/* Clear Filters */}
          <button
            onClick={() => {
              setSearchTerm('');
              setFilterConference('');
              setFilterDivision('');
            }}
            className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors"
          >
            Clear Filters
          </button>
        </div>
      </div>

      {/* Teams Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTeams.map((team) => (
          <div
            key={team.team_id}
            className="bg-white rounded-lg shadow-md p-6 card-hover"
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-xl font-semibold text-gray-900">
                  {team.name}
                </h3>
                <p className="text-gray-600">{team.city}</p>
              </div>
              <div className="text-right">
                <span className="inline-block px-2 py-1 text-xs font-semibold bg-nhl-blue text-white rounded">
                  {team.abbreviation}
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Conference:</span>
                <span className="font-medium">{team.conference}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Division:</span>
                <span className="font-medium">{team.division}</span>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-gray-200">
              <a
                href={`/teams/${team.team_id}`}
                className="inline-flex items-center text-nhl-blue hover:text-nhl-blue/80 font-medium"
              >
                <Users className="w-4 h-4 mr-1" />
                View Details
              </a>
            </div>
          </div>
        ))}
      </div>

      {/* No Results */}
      {filteredTeams.length === 0 && (
        <div className="text-center py-12">
          <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No teams found
          </h3>
          <p className="text-gray-600">
            Try adjusting your search or filter criteria
          </p>
        </div>
      )}
    </div>
  );
};

export default Teams;
