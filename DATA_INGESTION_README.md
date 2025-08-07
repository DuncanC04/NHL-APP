# NHL Data Ingestion Guide

This guide explains how to ingest NHL data from CSV files into the PostgreSQL database.

## Overview

The data ingestion process reads CSV files from the `Data_CSV` folder and inserts the data into the appropriate database tables. The process handles:

- Team data (teams.csv)
- Player data (skaters.csv, goalies.csv)
- Player statistics (skaters.csv, goalies.csv)
- Team statistics (teams.csv)

## Prerequisites

1. **Docker Environment**: Make sure the Docker containers are running
2. **CSV Files**: Ensure the following CSV files are in the `Data_CSV` folder:
   - `teams.csv` - Team-level statistics
   - `skaters.csv` - Skater player data and statistics
   - `goalies.csv` - Goalie player data and statistics
   - `lines.csv` - Line combinations (optional)

## Running Data Ingestion

### Option 1: Using Docker (Recommended)

1. **Start the Docker containers**:
   ```bash
   docker-compose up -d
   ```

2. **Run the data ingestion**:
   ```bash
   # Method 1: Using the shell script
   chmod +x run_data_ingestion.sh
   ./run_data_ingestion.sh
   
   # Method 2: Direct Python execution
   python3 docker_data_ingestion.py
   ```

### Option 2: Local Environment

1. **Install dependencies**:
   ```bash
   pip install -r requirements_data_ingestion.txt
   ```

2. **Run the data ingestion**:
   ```bash
   python3 data_ingestion.py
   ```

## Data Structure

### Teams Data (teams.csv)
- **team**: Team abbreviation (e.g., VGK, TOR)
- **name**: Team name (e.g., VGK, TOR)
- **season**: Season year (e.g., 2024)
- **situation**: Game situation (other, all, 5on5, 4on5, 5on4)
- **games_played**: Number of games played
- **goalsFor/goalsAgainst**: Goals for/against
- **shotsOnGoalFor/shotsOnGoalAgainst**: Shots on goal for/against
- **faceOffsWonFor/faceOffsWonAgainst**: Faceoffs won for/against
- **hitsFor/hitsAgainst**: Hits for/against
- **takeawaysFor/takeawaysAgainst**: Takeaways for/against
- **giveawaysFor/giveawaysAgainst**: Giveaways for/against
- **penalityMinutesFor/penalityMinutesAgainst**: Penalty minutes for/against

### Player Data (skaters.csv, goalies.csv)
- **playerId**: Unique player identifier
- **name**: Player name
- **team**: Team abbreviation
- **position**: Player position (L, R, C, D, G)
- **season**: Season year
- **situation**: Game situation
- **games_played**: Number of games played
- **icetime**: Total ice time in seconds
- **I_F_goals**: Goals scored
- **I_F_primaryAssists**: Primary assists
- **I_F_secondaryAssists**: Secondary assists
- **I_F_shotsOnGoal**: Shots on goal
- **I_F_hits**: Hits
- **I_F_takeaways**: Takeaways
- **I_F_giveaways**: Giveaways
- **I_F_penalityMinutes**: Penalty minutes
- **faceoffsWon/faceoffsLost**: Faceoffs won/lost
- **shotsBlockedByPlayer**: Shots blocked

## Database Tables

### Teams Table
- Stores team information (name, abbreviation, conference, division)
- Populated from teams.csv

### Players Table
- Stores player information (name, team, position)
- Populated from skaters.csv and goalies.csv

### Player Stats Table
- Stores player statistics by season and situation
- Populated from skaters.csv and goalies.csv

### Team Stats Table
- Stores team statistics by season and situation
- Populated from teams.csv

## Data Processing Logic

### Team Data Processing
1. Extracts unique teams from teams.csv
2. Maps team abbreviations to conferences and divisions
3. Inserts team records if they don't already exist

### Player Data Processing
1. Extracts unique players from skaters.csv and goalies.csv
2. Links players to teams using team abbreviations
3. Inserts player records if they don't already exist

### Statistics Processing
1. Processes player statistics by season and situation
2. Calculates derived statistics (points, faceoff percentage)
3. Handles missing values gracefully
4. Avoids duplicate entries

## Error Handling

The ingestion process includes comprehensive error handling:

- **Database Connection**: Retry logic for Docker environment
- **Missing Teams**: Warning logs for players with unknown teams
- **Duplicate Data**: Skips existing records
- **Missing Values**: Handles null/missing CSV values
- **Data Validation**: Validates data before insertion

## Logging

The process provides detailed logging:

- **INFO**: Successful operations (insertions, skips)
- **WARNING**: Non-critical issues (missing teams, etc.)
- **ERROR**: Critical failures (database errors, etc.)

## Troubleshooting

### Common Issues

1. **Database Connection Failed**
   - Ensure Docker containers are running
   - Check database credentials in DB_CONFIG
   - Verify PostgreSQL service is healthy

2. **CSV Files Not Found**
   - Ensure CSV files are in the `Data_CSV` folder
   - Check file permissions
   - Verify file names match expected format

3. **Data Insertion Errors**
   - Check database schema matches expected structure
   - Verify CSV column names match expected format
   - Review error logs for specific issues

### Debug Mode

To enable debug logging, modify the logging level in the script:

```python
logging.basicConfig(level=logging.DEBUG, format='%(asctime)s - %(levelname)s - %(message)s')
```

## Performance Considerations

- **Large Files**: The script processes large CSV files efficiently using pandas
- **Batch Processing**: Consider processing files in batches for very large datasets
- **Memory Usage**: Monitor memory usage when processing large files
- **Database Performance**: Consider indexing strategies for better query performance

## Data Validation

The ingestion process includes basic data validation:

- **Team Abbreviations**: Validates against expected NHL team codes
- **Player Positions**: Validates position codes (L, R, C, D, G)
- **Season Years**: Validates season format
- **Numeric Values**: Handles missing numeric values

## Future Enhancements

Potential improvements for the data ingestion process:

1. **Data Quality Checks**: Additional validation rules
2. **Incremental Updates**: Support for updating existing data
3. **Data Transformation**: More sophisticated data processing
4. **Performance Optimization**: Parallel processing for large datasets
5. **Monitoring**: Real-time progress tracking
6. **Backup/Restore**: Data backup before ingestion

## Support

For issues or questions about the data ingestion process:

1. Check the logs for error messages
2. Verify CSV file format and content
3. Ensure database schema is correct
4. Review this documentation

## Example Usage

```bash
# Start the application
docker-compose up -d

# Wait for services to be ready
sleep 30

# Run data ingestion
python3 docker_data_ingestion.py

# Check the results
docker-compose logs backend
```

This will populate your NHL database with the 2024-2025 season data from your CSV files.
