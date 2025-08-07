# Data Setup Guide

This guide will help you set up the NHL data required for the application to function properly.

## 📊 Required Data Files

The application requires the following CSV files from MoneyPuck.com:

1. **skaters.csv** - Player statistics and advanced metrics (~3.3MB)
2. **goalies.csv** - Goaltender statistics and performance data (~95KB)
3. **teams.csv** - Team information and standings (~97KB)
4. **lines.csv** - Line combinations and performance data (~1.6MB)

## 🎯 Step-by-Step Setup

### Step 1: Download Data from MoneyPuck.com

1. Visit [MoneyPuck.com Data Page](https://moneypuck.com/data.htm)
2. Scroll down to the "CSV Downloads" section
3. Download the following files:
   - **skaters.csv** - Click "Download skaters.csv"
   - **goalies.csv** - Click "Download goalies.csv"
   - **teams.csv** - Click "Download teams.csv"
   - **lines.csv** - Click "Download lines.csv"

### Step 2: Create Data Directory

Create the `Data_CSV` directory in your project root:

```bash
mkdir Data_CSV
```

### Step 3: Place Data Files

Copy the downloaded CSV files to the `Data_CSV` directory:

```bash
# Example (adjust paths as needed)
cp ~/Downloads/skaters.csv Data_CSV/
cp ~/Downloads/goalies.csv Data_CSV/
cp ~/Downloads/teams.csv Data_CSV/
cp ~/Downloads/lines.csv Data_CSV/
```

Your directory structure should look like this:
```
nhl-app/
├── Data_CSV/
│   ├── skaters.csv
│   ├── goalies.csv
│   ├── teams.csv
│   └── lines.csv
├── frontend/
├── backend/
├── ml-api/
└── ...
```

### Step 4: Start the Application

Start the Docker containers:

```bash
docker-compose up -d
```

### Step 5: Run Data Ingestion

Copy the data ingestion script and data files to the container:

```bash
# Copy the data ingestion script
docker cp docker_data_ingestion.py nhl_ml_api:/app/

# Copy the Data_CSV directory
docker cp Data_CSV/ nhl_ml_api:/app/

# Run the data ingestion
docker exec nhl_ml_api python docker_data_ingestion.py
```

### Step 6: Verify Data Ingestion

Check that the data was loaded successfully:

```bash
# Check the number of records in each table
docker exec nhl_postgres psql -U nhl_user -d nhl_data -c "
SELECT 'teams' as table_name, COUNT(*) as count FROM teams
UNION ALL
SELECT 'players' as table_name, COUNT(*) as count FROM players
UNION ALL
SELECT 'player_stats' as table_name, COUNT(*) as count FROM player_stats;
"
```

You should see:
- **teams**: ~33 records
- **players**: ~1000+ records
- **player_stats**: ~1000+ records

## 🚨 Troubleshooting

### Common Issues

1. **"No such file or directory" error**
   - Make sure the `Data_CSV` directory exists and contains the CSV files
   - Check that the file names match exactly (case-sensitive)

2. **"Permission denied" error**
   - Make sure you have read permissions on the CSV files
   - Try running the copy commands with sudo if needed

3. **"Connection refused" error**
   - Make sure the Docker containers are running
   - Check that the database container is healthy

4. **"Column does not exist" error**
   - Make sure you're using the latest CSV files from MoneyPuck.com
   - The data schema may have changed in newer versions

### Data File Validation

Before running ingestion, verify your CSV files:

```bash
# Check file sizes (should be roughly):
# skaters.csv: ~3.3MB
# goalies.csv: ~95KB
# teams.csv: ~97KB
# lines.csv: ~1.6MB

ls -la Data_CSV/
```

### Alternative: Manual Data Ingestion

If the automated script fails, you can manually import the data:

```bash
# Connect to the database
docker exec -it nhl_postgres psql -U nhl_user -d nhl_data

# Then run SQL commands to import your data
# (See database/init.sql for table structure)
```

## 📈 What You Get

After successful data ingestion, your application will have:

- **Complete player database** with statistics and advanced metrics
- **Team information** with standings and performance data
- **Game data** for analysis and predictions
- **Advanced analytics** capabilities
- **Interactive visualizations** and graphs

## 🔄 Updating Data

To update your data with newer statistics:

1. Download the latest CSV files from MoneyPuck.com
2. Replace the files in your `Data_CSV` directory
3. Run the data ingestion script again

**Note**: The ingestion script will handle duplicates and updates automatically.

## 📞 Support

If you encounter issues with data setup:

1. Check the [MoneyPuck.com FAQ](https://moneypuck.com/faq.htm)
2. Verify your CSV files are not corrupted
3. Check the application logs: `docker-compose logs ml-api`
4. Ensure you have sufficient disk space (~10MB for data files)

---

**Happy analyzing! 🏒📊**
