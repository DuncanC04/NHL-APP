import React, { useState } from 'react';
import { PieChart, BarChart3, TrendingUp } from 'lucide-react';
import axios from 'axios';

const Graphs = () => {
  const [graphType, setGraphType] = useState('bar');
  const [graphData, setGraphData] = useState(null);
  const [loading, setLoading] = useState(false);

  const graphTypes = [
    {
      id: 'bar',
      name: 'Bar Chart',
      description: 'Display data as vertical bars',
      icon: BarChart3
    },
    {
      id: 'line',
      name: 'Line Chart',
      description: 'Show trends over time',
      icon: TrendingUp
    },
    {
      id: 'pie',
      name: 'Pie Chart',
      description: 'Show proportions of data',
      icon: PieChart
    },
    {
      id: 'scatter',
      name: 'Scatter Plot',
      description: 'Show correlation between variables',
      icon: TrendingUp
    }
  ];

  const generateGraph = async () => {
    setLoading(true);
    try {
      const response = await axios.post('http://localhost:8000/graph', {
        graph_type: graphType,
        data_config: {
          title: `Sample ${graphType} Chart`,
          x_label: 'Categories',
          y_label: 'Values'
        }
      });
      
      setGraphData(response.data);
    } catch (error) {
      console.error('Error generating graph:', error);
      setGraphData({ error: 'Failed to generate graph' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">
          Data Visualization
        </h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
          Create interactive graphs and charts from NHL data
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Graph Controls */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Generate Graph
          </h2>

          {/* Graph Type Selection */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Graph Type
            </label>
            <div className="grid grid-cols-1 gap-3">
              {graphTypes.map((type) => {
                const Icon = type.icon;
                return (
                  <button
                    key={type.id}
                    onClick={() => setGraphType(type.id)}
                    className={`flex items-center p-4 rounded-lg border-2 transition-colors ${
                      graphType === type.id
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

          {/* Generate Button */}
          <button
            onClick={generateGraph}
            disabled={loading}
            className="w-full flex items-center justify-center px-4 py-2 bg-nhl-blue text-white rounded-md hover:bg-nhl-blue/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
            ) : (
              <PieChart className="w-4 h-4 mr-2" />
            )}
            {loading ? 'Generating Graph...' : 'Generate Graph'}
          </button>
        </div>

        {/* Graph Display */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Graph Preview
          </h2>

          {graphData ? (
            <div className="space-y-4">
              {graphData.error ? (
                <div className="bg-red-50 border border-red-200 rounded-md p-4">
                  <div className="flex">
                    <div className="flex-shrink-0">
                      <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <div className="ml-3">
                      <h3 className="text-sm font-medium text-red-800">
                        Graph Error
                      </h3>
                      <div className="mt-2 text-sm text-red-700">
                        {graphData.error}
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
                          Graph Generated Successfully
                        </h3>
                        <div className="mt-2 text-sm text-green-700">
                          Type: {graphData.graph_type}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gray-50 rounded-md p-4">
                    <h4 className="font-medium text-gray-900 mb-2">Graph Data:</h4>
                    <pre className="text-sm text-gray-700 whitespace-pre-wrap max-h-64 overflow-y-auto">
                      {JSON.stringify(graphData.graph_data, null, 2)}
                    </pre>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-8">
              <PieChart className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No graph generated yet
              </h3>
              <p className="text-gray-600">
                Select a graph type and click "Generate Graph" to get started
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Sample Graphs */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">
          Sample Visualizations
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="border border-gray-200 rounded-lg p-4">
            <h3 className="font-semibold text-gray-900 mb-2">Team Performance</h3>
            <p className="text-sm text-gray-600 mb-4">
              Bar chart showing team wins, losses, and points
            </p>
            <div className="h-48 bg-gray-100 rounded flex items-center justify-center">
              <span className="text-gray-500">Chart Placeholder</span>
            </div>
          </div>

          <div className="border border-gray-200 rounded-lg p-4">
            <h3 className="font-semibold text-gray-900 mb-2">Player Statistics</h3>
            <p className="text-sm text-gray-600 mb-4">
              Line chart showing player performance over time
            </p>
            <div className="h-48 bg-gray-100 rounded flex items-center justify-center">
              <span className="text-gray-500">Chart Placeholder</span>
            </div>
          </div>

          <div className="border border-gray-200 rounded-lg p-4">
            <h3 className="font-semibold text-gray-900 mb-2">Goal Distribution</h3>
            <p className="text-sm text-gray-600 mb-4">
              Pie chart showing goal distribution by team
            </p>
            <div className="h-48 bg-gray-100 rounded flex items-center justify-center">
              <span className="text-gray-500">Chart Placeholder</span>
            </div>
          </div>

          <div className="border border-gray-200 rounded-lg p-4">
            <h3 className="font-semibold text-gray-900 mb-2">Season Trends</h3>
            <p className="text-sm text-gray-600 mb-4">
              Scatter plot showing team performance trends
            </p>
            <div className="h-48 bg-gray-100 rounded flex items-center justify-center">
              <span className="text-gray-500">Chart Placeholder</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Graphs;
