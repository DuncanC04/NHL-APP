import React, { useState, useEffect } from 'react';
import { 
  Users, 
  User, 
  Calendar, 
  TrendingUp, 
  BarChart3, 
  Trophy,
  Activity,
  Target
} from 'lucide-react';
import axios from 'axios';

const Dashboard = () => {
  const [stats, setStats] = useState({
    teams: 0,
    players: 0,
    games: 0,
    predictions: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        // Fetch basic statistics
        const [teamsRes, playersRes, gamesRes] = await Promise.all([
          axios.get('/api/teams'),
          axios.get('/api/players?limit=1'),
          axios.get('/api/games?limit=1')
        ]);

        setStats({
          teams: teamsRes.data.length,
          players: playersRes.data.length,
          games: gamesRes.data.length,
          predictions: 0 // This would come from ML API
        });
      } catch (error) {
        console.error('Error fetching stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const cards = [
    {
      title: 'Total Teams',
      value: stats.teams,
      icon: Users,
      color: 'bg-blue-500',
      description: 'NHL teams in database'
    },
    {
      title: 'Total Players',
      value: stats.players,
      icon: User,
      color: 'bg-green-500',
      description: 'Players tracked'
    },
    {
      title: 'Total Games',
      value: stats.games,
      icon: Calendar,
      color: 'bg-purple-500',
      description: 'Games analyzed'
    },
    {
      title: 'Predictions',
      value: stats.predictions,
      icon: TrendingUp,
      color: 'bg-orange-500',
      description: 'ML predictions made'
    }
  ];

  const features = [
    {
      title: 'Team Analytics',
      description: 'Comprehensive team performance analysis and statistics',
      icon: Trophy,
      href: '/teams'
    },
    {
      title: 'Player Insights',
      description: 'Detailed player statistics and performance trends',
      icon: User,
      href: '/players'
    },
    {
      title: 'Game Analysis',
      description: 'Game-by-game analysis and historical data',
      icon: Calendar,
      href: '/games'
    },
    {
      title: 'Predictions',
      description: 'Machine learning models for game outcomes and player performance',
      icon: Target,
      href: '/predictions'
    },
    {
      title: 'Data Visualization',
      description: 'Interactive graphs and charts for data exploration',
      icon: BarChart3,
      href: '/graphs'
    },
    {
      title: 'Advanced Analytics',
      description: 'Advanced statistical analysis and insights',
      icon: Activity,
      href: '/analytics'
    }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-nhl-blue"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          NHL Data Analysis Dashboard
        </h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
          Comprehensive analytics and machine learning insights for NHL data
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.title}
              className="bg-white rounded-lg shadow-md p-6 card-hover"
            >
              <div className="flex items-center">
                <div className={`p-3 rounded-full ${card.color}`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">
                    {card.title}
                  </p>
                  <p className="text-2xl font-bold text-gray-900">
                    {card.value.toLocaleString()}
                  </p>
                </div>
              </div>
              <p className="mt-2 text-sm text-gray-500">
                {card.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* Features Grid */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-6">
          Explore Features
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <a
                key={feature.title}
                href={feature.href}
                className="bg-white rounded-lg shadow-md p-6 card-hover block"
              >
                <div className="flex items-center mb-4">
                  <div className="p-2 bg-nhl-blue rounded-lg">
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="ml-3 text-lg font-semibold text-gray-900">
                    {feature.title}
                  </h3>
                </div>
                <p className="text-gray-600">
                  {feature.description}
                </p>
              </a>
            );
          })}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          Quick Actions
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <a
            href="/teams"
            className="flex items-center justify-center px-4 py-2 bg-nhl-blue text-white rounded-md hover:bg-nhl-blue/90 transition-colors"
          >
            <Users className="w-4 h-4 mr-2" />
            View Teams
          </a>
          <a
            href="/players"
            className="flex items-center justify-center px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
          >
            <User className="w-4 h-4 mr-2" />
            Browse Players
          </a>
          <a
            href="/predictions"
            className="flex items-center justify-center px-4 py-2 bg-orange-600 text-white rounded-md hover:bg-orange-700 transition-colors"
          >
            <TrendingUp className="w-4 h-4 mr-2" />
            Make Predictions
          </a>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
