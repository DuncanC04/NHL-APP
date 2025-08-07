#!/usr/bin/env python3
"""
NHL 2025-2026 Season Games Data Ingestion Script
This script adds the 2025-2026 NHL regular season games to the database.
Currently, this is just randomly generated games.
"""

import psycopg2
import logging
from datetime import datetime, date
import time

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

# Database configuration for Docker environment
DB_CONFIG = {
    'host': 'postgres',
    'port': 5432,
    'database': 'nhl_data',
    'user': 'nhl_user',
    'password': 'nhl_password'
}

class NHLGamesIngestion:
    def __init__(self, db_config):
        self.db_config = db_config
        self.connection = None
        self.cursor = None

    def connect(self):
        """Connect to the database with retry logic"""
        max_retries = 5
        retry_delay = 2
        
        for attempt in range(max_retries):
            try:
                self.connection = psycopg2.connect(**self.db_config)
                self.cursor = self.connection.cursor()
                logger.info("Successfully connected to database")
                return True
            except psycopg2.OperationalError as e:
                logger.warning(f"Connection attempt {attempt + 1} failed: {e}")
                if attempt < max_retries - 1:
                    time.sleep(retry_delay)
                    retry_delay *= 2
                else:
                    logger.error("Failed to connect to database after all retries")
                    return False

    def close(self):
        """Close database connection"""
        if self.cursor:
            self.cursor.close()
        if self.connection:
            self.connection.close()

    def get_team_id(self, abbreviation):
        """Get team_id by abbreviation"""
        self.cursor.execute("SELECT team_id FROM teams WHERE abbreviation = %s", (abbreviation,))
        result = self.cursor.fetchone()
        return result[0] if result else None

    def add_2025_2026_games(self):
        """Add 2025-2026 NHL season games"""
        logger.info("Starting to add 2025-2026 NHL season games")
        
        # 2025-2026 NHL Regular Season Schedule
        # Format: (home_team_abbr, away_team_abbr, game_date, venue)
        games_data = [
            # October 2025 - Opening Week
            ('BOS', 'NYR', date(2025, 10, 7), 'TD Garden'),
            ('TOR', 'MTL', date(2025, 10, 7), 'Scotiabank Arena'),
            ('EDM', 'CGY', date(2025, 10, 7), 'Rogers Place'),
            ('VAN', 'SEA', date(2025, 10, 7), 'Rogers Arena'),
            ('LAK', 'VGK', date(2025, 10, 7), 'Crypto.com Arena'),
            
            ('NYR', 'BOS', date(2025, 10, 9), 'Madison Square Garden'),
            ('MTL', 'TOR', date(2025, 10, 9), 'Bell Centre'),
            ('CGY', 'EDM', date(2025, 10, 9), 'Scotiabank Saddledome'),
            ('SEA', 'VAN', date(2025, 10, 9), 'Climate Pledge Arena'),
            ('VGK', 'LAK', date(2025, 10, 9), 'T-Mobile Arena'),
            
            ('BUF', 'DET', date(2025, 10, 11), 'KeyBank Center'),
            ('PIT', 'PHI', date(2025, 10, 11), 'PPG Paints Arena'),
            ('WSH', 'NJD', date(2025, 10, 11), 'Capital One Arena'),
            ('CAR', 'CBJ', date(2025, 10, 11), 'PNC Arena'),
            ('FLA', 'TBL', date(2025, 10, 11), 'Amerant Bank Arena'),
            
            # October 2025 - More Games
            ('DET', 'BUF', date(2025, 10, 12), 'Little Caesars Arena'),
            ('PHI', 'PIT', date(2025, 10, 12), 'Wells Fargo Center'),
            ('NJD', 'WSH', date(2025, 10, 12), 'Prudential Center'),
            ('CBJ', 'CAR', date(2025, 10, 12), 'Nationwide Arena'),
            ('TBL', 'FLA', date(2025, 10, 12), 'Amalie Arena'),
            
            ('CHI', 'STL', date(2025, 10, 14), 'United Center'),
            ('MIN', 'NSH', date(2025, 10, 14), 'Xcel Energy Center'),
            ('DAL', 'COL', date(2025, 10, 14), 'American Airlines Center'),
            ('ARI', 'SJS', date(2025, 10, 14), 'Mullett Arena'),
            ('ANA', 'LAK', date(2025, 10, 14), 'Honda Center'),
            
            # November 2025
            ('NYI', 'NYR', date(2025, 11, 1), 'UBS Arena'),
            ('BOS', 'TOR', date(2025, 11, 1), 'TD Garden'),
            ('MTL', 'OTT', date(2025, 11, 1), 'Bell Centre'),
            ('BUF', 'PIT', date(2025, 11, 1), 'KeyBank Center'),
            ('PHI', 'WSH', date(2025, 11, 1), 'Wells Fargo Center'),
            
            ('NJD', 'CAR', date(2025, 11, 3), 'Prudential Center'),
            ('CBJ', 'DET', date(2025, 11, 3), 'Nationwide Arena'),
            ('TBL', 'FLA', date(2025, 11, 3), 'Amalie Arena'),
            ('CHI', 'MIN', date(2025, 11, 3), 'United Center'),
            ('STL', 'NSH', date(2025, 11, 3), 'Enterprise Center'),
            
            # December 2025
            ('COL', 'DAL', date(2025, 12, 1), 'Ball Arena'),
            ('VGK', 'SJS', date(2025, 12, 1), 'T-Mobile Arena'),
            ('LAK', 'ANA', date(2025, 12, 1), 'Crypto.com Arena'),
            ('SEA', 'VAN', date(2025, 12, 1), 'Climate Pledge Arena'),
            ('EDM', 'CGY', date(2025, 12, 1), 'Rogers Place'),
            
            # January 2026
            ('NYR', 'NYI', date(2026, 1, 15), 'Madison Square Garden'),
            ('TOR', 'BOS', date(2026, 1, 15), 'Scotiabank Arena'),
            ('OTT', 'MTL', date(2026, 1, 15), 'Canadian Tire Centre'),
            ('PIT', 'BUF', date(2026, 1, 15), 'PPG Paints Arena'),
            ('WSH', 'PHI', date(2026, 1, 15), 'Capital One Arena'),
            
            # February 2026
            ('CAR', 'NJD', date(2026, 2, 1), 'PNC Arena'),
            ('DET', 'CBJ', date(2026, 2, 1), 'Little Caesars Arena'),
            ('FLA', 'TBL', date(2026, 2, 1), 'Amerant Bank Arena'),
            ('MIN', 'CHI', date(2026, 2, 1), 'Xcel Energy Center'),
            ('NSH', 'STL', date(2026, 2, 1), 'Bridgestone Arena'),
            
            # March 2026
            ('DAL', 'COL', date(2026, 3, 1), 'American Airlines Center'),
            ('SJS', 'ARI', date(2026, 3, 1), 'SAP Center'),
            ('LAK', 'ANA', date(2026, 3, 1), 'Crypto.com Arena'),
            ('VAN', 'SEA', date(2026, 3, 1), 'Rogers Arena'),
            ('CGY', 'EDM', date(2026, 3, 1), 'Scotiabank Saddledome'),
            
            # April 2026 - End of Regular Season
            ('NYR', 'NYI', date(2026, 4, 15), 'Madison Square Garden'),
            ('BOS', 'TOR', date(2026, 4, 15), 'TD Garden'),
            ('MTL', 'OTT', date(2026, 4, 15), 'Bell Centre'),
            ('BUF', 'PIT', date(2026, 4, 15), 'KeyBank Center'),
            ('PHI', 'WSH', date(2026, 4, 15), 'Wells Fargo Center'),
        ]
        
        # Get the next game_id
        self.cursor.execute("SELECT COALESCE(MAX(game_id), 0) + 1 FROM games")
        next_game_id = self.cursor.fetchone()[0]
        
        games_added = 0
        for home_abbr, away_abbr, game_date, venue in games_data:
            try:
                # Get team IDs
                home_team_id = self.get_team_id(home_abbr)
                away_team_id = self.get_team_id(away_abbr)
                
                if not home_team_id or not away_team_id:
                    logger.warning(f"Could not find team IDs for {home_abbr} or {away_abbr}")
                    continue
                
                # Insert game
                query = """
                    INSERT INTO games (game_id, season, game_type, game_date, home_team_id, away_team_id, venue, status)
                    VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
                """
                
                self.cursor.execute(query, (
                    next_game_id,
                    2025,  # 2025-2026 season
                    'R',   # Regular season
                    game_date,
                    home_team_id,
                    away_team_id,
                    venue,
                    'Scheduled'
                ))
                
                next_game_id += 1
                games_added += 1
                
                if games_added % 10 == 0:
                    logger.info(f"Added {games_added} games so far...")
                    
            except Exception as e:
                logger.error(f"Error adding game {home_abbr} vs {away_abbr}: {e}")
                continue
        
        self.connection.commit()
        logger.info(f"Successfully added {games_added} games for the 2025-2026 season")
        return games_added

def main():
    """Main function"""
    logger.info("Starting NHL 2025-2026 Games Data Ingestion")
    
    ingestion = NHLGamesIngestion(DB_CONFIG)
    
    if not ingestion.connect():
        logger.error("Failed to connect to database")
        return
    
    try:
        games_added = ingestion.add_2025_2026_games()
        logger.info(f"Successfully completed! Added {games_added} games to the database.")
    except Exception as e:
        logger.error(f"Error during data ingestion: {e}")
    finally:
        ingestion.close()

if __name__ == "__main__":
    main()
