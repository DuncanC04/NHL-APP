#!/usr/bin/env python3
"""
NHL Data Ingestion Script for Docker Environment
This script reads CSV files from the Data_CSV folder and inserts the data into the PostgreSQL database.
Designed to run within the Docker environment.
"""

import os
import csv
import psycopg2
import pandas as pd
from datetime import datetime
import logging
import time

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

# Database configuration for Docker environment
DB_CONFIG = {
    'host': 'postgres',  # Docker service name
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
        """Establish connection to PostgreSQL database with retry logic"""
        max_retries = 30
        retry_delay = 2
        
        for attempt in range(max_retries):
            try:
                self.connection = psycopg2.connect(**self.db_config)
                self.cursor = self.connection.cursor()
                logger.info("Successfully connected to PostgreSQL database")
                return
            except psycopg2.OperationalError as e:
                if attempt < max_retries - 1:
                    logger.warning(f"Database connection attempt {attempt + 1} failed: {e}")
                    logger.info(f"Retrying in {retry_delay} seconds...")
                    time.sleep(retry_delay)
                else:
                    logger.error(f"Failed to connect to database after {max_retries} attempts: {e}")
                    raise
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
        query = "SELECT team_id FROM teams WHERE abbreviation = %s"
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
        
        # Get the next team_id
        self.cursor.execute("SELECT COALESCE(MAX(team_id), 0) + 1 FROM teams")
        next_team_id = self.cursor.fetchone()[0]
        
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
                INSERT INTO teams (team_id, name, abbreviation, conference, division, city)
                VALUES (%s, %s, %s, %s, %s, %s)
                RETURNING team_id
            """
            
            # Default values for conference and division
            conference = 'Eastern' if team_abbr in ['BOS', 'BUF', 'DET', 'FLA', 'MTL', 'OTT', 'TBL', 'TOR', 'CAR', 'CBJ', 'NJD', 'NYI', 'NYR', 'PHI', 'PIT', 'WSH'] else 'Western'
            division = 'Atlantic' if team_abbr in ['BOS', 'BUF', 'DET', 'FLA', 'MTL', 'OTT', 'TBL', 'TOR'] else \
                      'Metropolitan' if team_abbr in ['CAR', 'CBJ', 'NJD', 'NYI', 'NYR', 'PHI', 'PIT', 'WSH'] else \
                      'Central' if team_abbr in ['ARI', 'CHI', 'COL', 'DAL', 'MIN', 'NSH', 'STL', 'WPG'] else 'Pacific'
            
            self.execute_query(query, (next_team_id, team_name, team_abbr, conference, division, team_name))
            logger.info(f"Inserted team: {team_name} ({team_abbr}) with ID {next_team_id}")
            next_team_id += 1
    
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
                INSERT INTO players (player_id, name, team_id, position)
                VALUES (%s, %s, %s, %s)
            """
            
            self.execute_query(insert_query, (player_id, name, team_id, position))
            logger.info(f"Inserted player: {name} ({position}) - {team_abbr}")
    
    def insert_player_stats(self, csv_file):
        """Insert player statistics from CSV"""
        logger.info(f"Processing player statistics from {csv_file}")
        
        # Read CSV file
        df = pd.read_csv(csv_file)
        
        for _, row in df.iterrows():
            player_id = row['playerId']
            team_abbr = row['team']
            games_played = row.get('games_played', 0)
            
            # Get team ID
            team_id = self.get_team_id(team_abbr)
            if not team_id:
                logger.warning(f"Team {team_abbr} not found for player stats")
                continue
            
            # Check if stats already exist for this player and season
            query = "SELECT id FROM player_stats WHERE player_id = %s AND team_id = %s"
            self.cursor.execute(query, (player_id, team_id))
            if self.cursor.fetchone():
                logger.info(f"Stats for player {player_id} team {team_abbr} already exist, skipping...")
                continue
            
            # Extract relevant statistics
            stats_query = """
                INSERT INTO player_stats (
                    player_id, team_id, goals, assists, points, shots, hits, blocks,
                    time_on_ice, penalty_minutes, face_off_wins, face_off_taken
                ) VALUES (
                    %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s
                )
            """
            
            # Extract values from CSV
            goals = row.get('I_F_goals', 0)
            assists = row.get('I_F_primaryAssists', 0) + row.get('I_F_secondaryAssists', 0)
            points = goals + assists
            shots = row.get('I_F_shotsOnGoal', 0)
            hits = row.get('I_F_hits', 0)
            blocks = row.get('shotsBlockedByPlayer', 0)
            time_on_ice = row.get('icetime', 0)
            penalty_minutes = row.get('I_F_penaltyMinutes', 0)
            face_off_wins = row.get('I_F_faceOffsWon', 0)
            face_off_taken = face_off_wins + row.get('faceoffsLost', 0)
            
            self.execute_query(stats_query, (
                player_id, team_id, goals, assists, points, shots, hits, blocks,
                time_on_ice, penalty_minutes, face_off_wins, face_off_taken
            ))
            
        logger.info(f"Completed processing player statistics from {csv_file}")
    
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
            
            logger.info("Data ingestion completed successfully!")
            
        except Exception as e:
            logger.error(f"Error during data ingestion: {e}")
            raise
        finally:
            self.close_connection()

def main():
    """Main function to run the data ingestion"""
    logger.info("Starting NHL data ingestion in Docker environment...")
    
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
