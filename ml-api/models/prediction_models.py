import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier, RandomForestRegressor
from sklearn.linear_model import LogisticRegression, LinearRegression
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import accuracy_score, mean_squared_error
import joblib
import os
from typing import Dict, Any, List

class PredictionModels:
    def __init__(self):
        self.models = {}
        self.scalers = {}
        self.model_types = [
            'game_outcome',
            'player_performance',
            'team_standings',
            'goal_prediction',
            'assist_prediction'
        ]
        
    def list_models(self) -> List[str]:
        """List available prediction models"""
        return self.model_types
    
    def predict(self, model_type: str, input_data: Dict[str, Any]) -> Dict[str, Any]:
        """Make predictions using the specified model"""
        if model_type not in self.model_types:
            raise ValueError(f"Model type {model_type} not available")
        
        if model_type == 'game_outcome':
            return self._predict_game_outcome(input_data)
        elif model_type == 'player_performance':
            return self._predict_player_performance(input_data)
        elif model_type == 'team_standings':
            return self._predict_team_standings(input_data)
        elif model_type == 'goal_prediction':
            return self._predict_goals(input_data)
        elif model_type == 'assist_prediction':
            return self._predict_assists(input_data)
        else:
            raise ValueError(f"Model type {model_type} not implemented")
    
    def _predict_game_outcome(self, input_data: Dict[str, Any]) -> Dict[str, Any]:
        """Predict game outcome (win/loss)"""
        try:
            # Extract features
            home_team_id = input_data.get('home_team_id')
            away_team_id = input_data.get('away_team_id')
            home_team_rank = input_data.get('home_team_rank', 15)
            away_team_rank = input_data.get('away_team_rank', 15)
            home_team_form = input_data.get('home_team_form', 0.5)
            away_team_form = input_data.get('away_team_form', 0.5)
            
            # Simple prediction logic (in a real app, this would use trained models)
            home_advantage = 0.1
            home_strength = (1 / home_team_rank) + home_team_form + home_advantage
            away_strength = (1 / away_team_rank) + away_team_form
            
            home_win_prob = home_strength / (home_strength + away_strength)
            
            prediction = 'home_win' if home_win_prob > 0.5 else 'away_win'
            confidence = max(home_win_prob, 1 - home_win_prob)
            
            return {
                'prediction': prediction,
                'confidence': round(confidence, 3),
                'home_win_probability': round(home_win_prob, 3),
                'away_win_probability': round(1 - home_win_prob, 3)
            }
        except Exception as e:
            return {'error': str(e)}
    
    def _predict_player_performance(self, input_data: Dict[str, Any]) -> Dict[str, Any]:
        """Predict player performance metrics"""
        try:
            player_id = input_data.get('player_id')
            games_played = input_data.get('games_played', 10)
            avg_goals = input_data.get('avg_goals', 0.3)
            avg_assists = input_data.get('avg_assists', 0.5)
            recent_form = input_data.get('recent_form', 1.0)
            
            # Simple prediction based on historical averages and recent form
            predicted_goals = avg_goals * recent_form * games_played
            predicted_assists = avg_assists * recent_form * games_played
            predicted_points = predicted_goals + predicted_assists
            
            return {
                'predicted_goals': round(predicted_goals, 1),
                'predicted_assists': round(predicted_assists, 1),
                'predicted_points': round(predicted_points, 1),
                'confidence': 0.7
            }
        except Exception as e:
            return {'error': str(e)}
    
    def _predict_team_standings(self, input_data: Dict[str, Any]) -> Dict[str, Any]:
        """Predict team standings"""
        try:
            team_id = input_data.get('team_id')
            current_points = input_data.get('current_points', 50)
            games_remaining = input_data.get('games_remaining', 20)
            avg_points_per_game = input_data.get('avg_points_per_game', 1.2)
            
            predicted_points = current_points + (games_remaining * avg_points_per_game)
            
            return {
                'predicted_final_points': round(predicted_points, 1),
                'predicted_wins': round(games_remaining * 0.6, 1),
                'predicted_losses': round(games_remaining * 0.3, 1),
                'predicted_overtime_losses': round(games_remaining * 0.1, 1)
            }
        except Exception as e:
            return {'error': str(e)}
    
    def _predict_goals(self, input_data: Dict[str, Any]) -> Dict[str, Any]:
        """Predict goals for a game"""
        try:
            home_team_goals_per_game = input_data.get('home_team_goals_per_game', 3.0)
            away_team_goals_per_game = input_data.get('away_team_goals_per_game', 2.8)
            home_team_defense = input_data.get('home_team_defense', 2.5)
            away_team_defense = input_data.get('away_team_defense', 2.7)
            
            predicted_home_goals = (home_team_goals_per_game + away_team_defense) / 2
            predicted_away_goals = (away_team_goals_per_game + home_team_defense) / 2
            
            return {
                'predicted_home_goals': round(predicted_home_goals, 1),
                'predicted_away_goals': round(predicted_away_goals, 1),
                'predicted_total_goals': round(predicted_home_goals + predicted_away_goals, 1)
            }
        except Exception as e:
            return {'error': str(e)}
    
    def _predict_assists(self, input_data: Dict[str, Any]) -> Dict[str, Any]:
        """Predict assists for a player"""
        try:
            player_id = input_data.get('player_id')
            avg_assists = input_data.get('avg_assists', 0.5)
            games_played = input_data.get('games_played', 10)
            team_goals_per_game = input_data.get('team_goals_per_game', 3.0)
            
            # Simple prediction based on team scoring and player's assist rate
            predicted_assists = avg_assists * games_played * (team_goals_per_game / 3.0)
            
            return {
                'predicted_assists': round(predicted_assists, 1),
                'confidence': 0.6
            }
        except Exception as e:
            return {'error': str(e)}
    
    def analyze_team_trends(self, games_data: pd.DataFrame, team_id: int) -> Dict[str, Any]:
        """Analyze team performance trends"""
        try:
            if games_data.empty:
                return {'error': 'No games data available'}
            
            # Calculate team performance in recent games
            team_games = games_data[
                (games_data['home_team_id'] == team_id) | 
                (games_data['away_team_id'] == team_id)
            ].copy()
            
            if team_games.empty:
                return {'error': 'No games found for team'}
            
            # Calculate wins, losses, goals for/against
            wins = 0
            goals_for = 0
            goals_against = 0
            
            for _, game in team_games.iterrows():
                if game['home_team_id'] == team_id:
                    team_score = game['home_score']
                    opponent_score = game['away_score']
                else:
                    team_score = game['away_score']
                    opponent_score = game['home_score']
                
                goals_for += team_score
                goals_against += opponent_score
                
                if team_score > opponent_score:
                    wins += 1
            
            total_games = len(team_games)
            win_rate = wins / total_games if total_games > 0 else 0
            avg_goals_for = goals_for / total_games if total_games > 0 else 0
            avg_goals_against = goals_against / total_games if total_games > 0 else 0
            
            return {
                'recent_games': total_games,
                'wins': wins,
                'losses': total_games - wins,
                'win_rate': round(win_rate, 3),
                'avg_goals_for': round(avg_goals_for, 2),
                'avg_goals_against': round(avg_goals_against, 2),
                'goal_differential': round(avg_goals_for - avg_goals_against, 2)
            }
        except Exception as e:
            return {'error': str(e)}
    
    def analyze_player_trends(self, player_stats: pd.DataFrame) -> Dict[str, Any]:
        """Analyze player performance trends"""
        try:
            if player_stats.empty:
                return {'error': 'No player stats available'}
            
            # Calculate trends
            recent_stats = player_stats.head(10)  # Last 10 games
            
            avg_goals = recent_stats['goals'].mean()
            avg_assists = recent_stats['assists'].mean()
            avg_points = recent_stats['points'].mean()
            avg_plus_minus = recent_stats['plus_minus'].mean()
            
            # Calculate trend (positive/negative)
            if len(recent_stats) >= 2:
                first_half = recent_stats.tail(len(recent_stats)//2)
                second_half = recent_stats.head(len(recent_stats)//2)
                
                goals_trend = second_half['goals'].mean() - first_half['goals'].mean()
                assists_trend = second_half['assists'].mean() - first_half['assists'].mean()
                points_trend = second_half['points'].mean() - first_half['points'].mean()
            else:
                goals_trend = 0
                assists_trend = 0
                points_trend = 0
            
            return {
                'avg_goals_per_game': round(avg_goals, 2),
                'avg_assists_per_game': round(avg_assists, 2),
                'avg_points_per_game': round(avg_points, 2),
                'avg_plus_minus': round(avg_plus_minus, 2),
                'goals_trend': round(goals_trend, 2),
                'assists_trend': round(assists_trend, 2),
                'points_trend': round(points_trend, 2)
            }
        except Exception as e:
            return {'error': str(e)}
