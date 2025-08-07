#!/usr/bin/env python3
"""
NHL Data Ingestion Script
This script reads CSV files from the Data_CSV folder and inserts the data into the PostgreSQL database.
"""

import os
import csv
import psycopg2
import pandas as pd
from datetime import datetime
import logging

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

# Database configuration
DB_CONFIG = {
    'host': 'localhost',
    'port': 5432,
    'database': 'nhl_data',
    'user': 'nhl_user',
    'password': 'nhl_password'
}

class NHLDataIngestion:
    def __init__(self, db_config):
        self.db_config = db_config
        self.connection = None
        self.cursor = None
        
    def connect_to_database(self):
        """Establish connection to PostgreSQL database"""
        try:
            self.connection = psycopg2.connect(**self.db_config)
            self.cursor = self.connection.cursor()
            logger.info("Successfully connected to PostgreSQL database")
        except Exception as e:
            logger.error(f"Failed to connect to database: {e}")
            raise
    
    def close_connection(self):
        """Close database connection"""
        if self.cursor:
            self.cursor.close()
        if self.connection:
            self.connection.close()
            logger.info("Database connection closed")
    
    def execute_query(self, query, params=None):
        """Execute a SQL query"""
        try:
            self.cursor.execute(query, params)
            self.connection.commit()
        except Exception as e:
            logger.error(f"Error executing query: {e}")
            self.connection.rollback()
            raise
    
    def get_team_id(self, team_abbreviation):
        """Get team ID from abbreviation"""
        query = "SELECT id FROM teams WHERE abbreviation = %s"
        self.cursor.execute(query, (team_abbreviation,))
        result = self.cursor.fetchone()
        return result[0] if result else None
    
    def insert_team_data(self, csv_file):
        """Insert team data from CSV"""
        logger.info(f"Processing team data from {csv_file}")
        
        # Read CSV file
        df = pd.read_csv(csv_file)
        
        # Get unique teams
        unique_teams = df[['team', 'name']].drop_duplicates()
        
        for _, row in unique_teams.iterrows():
            team_abbr = row['team']
            team_name = row['name']
            
            # Check if team already exists
            existing_team = self.get_team_id(team_abbr)
            if existing_team:
                logger.info(f"Team {team_abbr} already exists, skipping...")
                continue
            
            # Insert team
            query = """
                INSERT INTO teams (name, abbreviation, conference, division, city, state, country)
                VALUES (%s, %s, %s, %s, %s, %s, %s)
                RETURNING id
            """
            
            # Default values for conference and division (you may want to update these based on actual data)
            conference = 'Eastern' if team_abbr in ['BOS', 'BUF', 'DET', 'FLA', 'MTL', 'OTT', 'TBL', 'TOR', 'CAR', 'CBJ', 'NJD', 'NYI', 'NYR', 'PHI', 'PIT', 'WSH'] else 'Western'
            division = 'Atlantic' if team_abbr in ['BOS', 'BUF', 'DET', 'FLA', 'MTL', 'OTT', 'TBL', 'TOR'] else \
                      'Metropolitan' if team_abbr in ['CAR', 'CBJ', 'NJD', 'NYI', 'NYR', 'PHI', 'PIT', 'WSH'] else \
                      'Central' if team_abbr in ['ARI', 'CHI', 'COL', 'DAL', 'MIN', 'NSH', 'STL', 'WPG'] else 'Pacific'
            
            self.execute_query(query, (team_name, team_abbr, conference, division, team_name, '', 'USA'))
            logger.info(f"Inserted team: {team_name} ({team_abbr})")
    
    def insert_player_data(self, csv_file):
        """Insert player data from CSV"""
        logger.info(f"Processing player data from {csv_file}")
        
        # Read CSV file
        df = pd.read_csv(csv_file)
        
        # Get unique players
        unique_players = df[['playerId', 'name', 'team', 'position']].drop_duplicates()
        
        for _, row in unique_players.iterrows():
            player_id = row['playerId']
            name = row['name']
            team_abbr = row['team']
            position = row['position']
            
            # Check if player already exists
            query = "SELECT id FROM players WHERE player_id = %s"
            self.cursor.execute(query, (player_id,))
            if self.cursor.fetchone():
                logger.info(f"Player {name} already exists, skipping...")
                continue
            
            # Get team ID
            team_id = self.get_team_id(team_abbr)
            if not team_id:
                logger.warning(f"Team {team_abbr} not found for player {name}")
                continue
            
            # Insert player
            insert_query = """
                INSERT INTO players (player_id, name, team_id, position, jersey_number, height, weight, nationality, birth_date)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)
            """
            
            self.execute_query(insert_query, (
                player_id, name, team_id, position, None, None, None, 'USA', None
            ))
            logger.info(f"Inserted player: {name} ({position}) - {team_abbr}")
    
    def insert_player_stats(self, csv_file):
        """Insert player statistics from CSV"""
        logger.info(f"Processing player statistics from {csv_file}")
        
        # Read CSV file
        df = pd.read_csv(csv_file)
        
        for _, row in df.iterrows():
            player_id = row['playerId']
            season = row['season']
            team_abbr = row['team']
            situation = row['situation']
            games_played = row['games_played']
            
            # Get team ID
            team_id = self.get_team_id(team_abbr)
            if not team_id:
                logger.warning(f"Team {team_abbr} not found for player stats")
                continue
            
            # Check if stats already exist
            query = "SELECT id FROM player_stats WHERE player_id = %s AND season = %s AND situation = %s"
            self.cursor.execute(query, (player_id, season, situation))
            if self.cursor.fetchone():
                logger.info(f"Stats for player {player_id} season {season} situation {situation} already exist, skipping...")
                continue
            
            # Extract relevant statistics
            stats_query = """
                INSERT INTO player_stats (
                    player_id, team_id, season, situation, games_played, goals, assists, points,
                    shots, shooting_percentage, time_on_ice, plus_minus, penalty_minutes,
                    hits, blocked_shots, takeaways, giveaways, faceoff_wins, faceoff_losses,
                    faceoff_percentage, powerplay_goals, powerplay_assists, powerplay_points,
                    shorthanded_goals, shorthanded_assists, shorthanded_points, game_winning_goals,
                    overtime_goals, shots_against, saves, save_percentage, goals_against_average,
                    shutouts, wins, losses, ties, created_at, updated_at
                ) VALUES (
                    %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s,
                    %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s
                )
            """
            
            # Extract values from CSV (handle missing values)
            goals = row.get('I_F_goals', 0)
            assists = (row.get('I_F_primaryAssists', 0) or 0) + (row.get('I_F_secondaryAssists', 0) or 0)
            points = goals + assists
            shots = row.get('I_F_shotsOnGoal', 0)
            time_on_ice = row.get('icetime', 0)
            penalty_minutes = row.get('I_F_penalityMinutes', 0)
            hits = row.get('I_F_hits', 0)
            blocked_shots = row.get('shotsBlockedByPlayer', 0)
            takeaways = row.get('I_F_takeaways', 0)
            giveaways = row.get('I_F_giveaways', 0)
            faceoff_wins = row.get('faceoffsWon', 0)
            faceoff_losses = row.get('faceoffsLost', 0)
            
            # Calculate faceoff percentage
            faceoff_percentage = None
            if faceoff_wins + faceoff_losses > 0:
                faceoff_percentage = (faceoff_wins / (faceoff_wins + faceoff_losses)) * 100
            
            self.execute_query(stats_query, (
                player_id, team_id, season, situation, games_played, goals, assists, points,
                shots, None, time_on_ice, None, penalty_minutes, hits, blocked_shots,
                takeaways, giveaways, faceoff_wins, faceoff_losses, faceoff_percentage,
                None, None, None, None, None, None, None, None, None, None, None, None,
                None, None, None, datetime.now(), datetime.now()
            ))
            
        logger.info(f"Completed processing player statistics from {csv_file}")
    
    def insert_team_stats(self, csv_file):
        """Insert team statistics from CSV"""
        logger.info(f"Processing team statistics from {csv_file}")
        
        # Read CSV file
        df = pd.read_csv(csv_file)
        
        for _, row in df.iterrows():
            team_abbr = row['team']
            season = row['season']
            situation = row['situation']
            games_played = row['games_played']
            
            # Get team ID
            team_id = self.get_team_id(team_abbr)
            if not team_id:
                logger.warning(f"Team {team_abbr} not found for team stats")
                continue
            
            # Check if stats already exist
            query = "SELECT id FROM team_stats WHERE team_id = %s AND season = %s AND situation = %s"
            self.cursor.execute(query, (team_id, season, situation))
            if self.cursor.fetchone():
                logger.info(f"Stats for team {team_abbr} season {season} situation {situation} already exist, skipping...")
                continue
            
            # Extract relevant statistics
            stats_query = """
                INSERT INTO team_stats (
                    team_id, season, situation, games_played, wins, losses, ties, overtime_losses,
                    points, goals_for, goals_against, goal_differential, shots_for, shots_against,
                    shot_differential, powerplay_goals, powerplay_attempts, powerplay_percentage,
                    penalty_kill_goals_against, penalty_kill_attempts, penalty_kill_percentage,
                    faceoff_wins, faceoff_losses, faceoff_percentage, hits, blocked_shots,
                    takeaways, giveaways, penalty_minutes, created_at, updated_at
                ) VALUES (
                    %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s,
                    %s, %s, %s, %s, %s, %s, %s, %s, %s, %s
                )
            """
            
            # Extract values from CSV
            goals_for = row.get('goalsFor', 0)
            goals_against = row.get('goalsAgainst', 0)
            goal_differential = goals_for - goals_against
            shots_for = row.get('shotsOnGoalFor', 0)
            shots_against = row.get('shotsOnGoalAgainst', 0)
            shot_differential = shots_for - shots_against
            powerplay_goals = row.get('goalsFor', 0) if situation == '5on4' else 0
            penalty_kill_goals_against = row.get('goalsAgainst', 0) if situation == '4on5' else 0
            faceoff_wins = row.get('faceOffsWonFor', 0)
            faceoff_losses = row.get('faceOffsWonAgainst', 0)
            
            # Calculate faceoff percentage
            faceoff_percentage = None
            if faceoff_wins + faceoff_losses > 0:
                faceoff_percentage = (faceoff_wins / (faceoff_wins + faceoff_losses)) * 100
            
            self.execute_query(stats_query, (
                team_id, season, situation, games_played, None, None, None, None,
                None, goals_for, goals_against, goal_differential, shots_for, shots_against,
                shot_differential, powerplay_goals, None, None, penalty_kill_goals_against,
                None, None, faceoff_wins, faceoff_losses, faceoff_percentage,
                row.get('hitsFor', 0), None, row.get('takeawaysFor', 0), row.get('giveawaysFor', 0),
                row.get('penalityMinutesFor', 0), datetime.now(), datetime.now()
            ))
            
        logger.info(f"Completed processing team statistics from {csv_file}")
    
    def process_all_data(self):
        """Process all CSV files in the Data_CSV folder"""
        try:
            self.connect_to_database()
            
            # Process teams first (as other tables depend on them)
            teams_file = 'Data_CSV/teams.csv'
            if os.path.exists(teams_file):
                self.insert_team_data(teams_file)
            
            # Process players
            skaters_file = 'Data_CSV/skaters.csv'
            if os.path.exists(skaters_file):
                self.insert_player_data(skaters_file)
                self.insert_player_stats(skaters_file)
            
            # Process goalies
            goalies_file = 'Data_CSV/goalies.csv'
            if os.path.exists(goalies_file):
                self.insert_player_data(goalies_file)
                self.insert_player_stats(goalies_file)
            
            # Process team stats
            if os.path.exists(teams_file):
                self.insert_team_stats(teams_file)
            
            logger.info("Data ingestion completed successfully!")
            
        except Exception as e:
            logger.error(f"Error during data ingestion: {e}")
            raise
        finally:
            self.close_connection()

def main():
    """Main function to run the data ingestion"""
    logger.info("Starting NHL data ingestion...")
    
    # Check if Data_CSV folder exists
    if not os.path.exists('Data_CSV'):
        logger.error("Data_CSV folder not found!")
        return
    
    # Initialize and run data ingestion
    ingestion = NHLDataIngestion(DB_CONFIG)
    ingestion.process_all_data()
    
    logger.info("NHL data ingestion completed!")

if __name__ == "__main__":
    main()
