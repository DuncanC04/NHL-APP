-- NHL Data Analysis Database Initialization

-- Create tables for NHL data
CREATE TABLE IF NOT EXISTS teams (
    id SERIAL PRIMARY KEY,
    team_id INTEGER UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    abbreviation VARCHAR(3) NOT NULL,
    city VARCHAR(50) NOT NULL,
    division VARCHAR(50),
    conference VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS players (
    id SERIAL PRIMARY KEY,
    player_id INTEGER UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    position VARCHAR(10),
    team_id INTEGER REFERENCES teams(team_id),
    jersey_number INTEGER,
    height VARCHAR(10),
    weight INTEGER,
    birth_date DATE,
    nationality VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS games (
    id SERIAL PRIMARY KEY,
    game_id INTEGER UNIQUE NOT NULL,
    season INTEGER NOT NULL,
    game_type VARCHAR(10) NOT NULL,
    game_date DATE NOT NULL,
    home_team_id INTEGER REFERENCES teams(team_id),
    away_team_id INTEGER REFERENCES teams(team_id),
    home_score INTEGER,
    away_score INTEGER,
    venue VARCHAR(100),
    status VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS player_stats (
    id SERIAL PRIMARY KEY,
    player_id INTEGER REFERENCES players(player_id),
    game_id INTEGER REFERENCES games(game_id),
    team_id INTEGER REFERENCES teams(team_id),
    goals INTEGER DEFAULT 0,
    assists INTEGER DEFAULT 0,
    points INTEGER DEFAULT 0,
    plus_minus INTEGER DEFAULT 0,
    penalty_minutes INTEGER DEFAULT 0,
    shots INTEGER DEFAULT 0,
    hits INTEGER DEFAULT 0,
    blocks INTEGER DEFAULT 0,
    time_on_ice INTEGER DEFAULT 0,
    power_play_goals INTEGER DEFAULT 0,
    power_play_assists INTEGER DEFAULT 0,
    short_handed_goals INTEGER DEFAULT 0,
    short_handed_assists INTEGER DEFAULT 0,
    face_off_wins INTEGER DEFAULT 0,
    face_off_taken INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS team_stats (
    id SERIAL PRIMARY KEY,
    team_id INTEGER REFERENCES teams(team_id),
    season INTEGER NOT NULL,
    games_played INTEGER DEFAULT 0,
    wins INTEGER DEFAULT 0,
    losses INTEGER DEFAULT 0,
    overtime_losses INTEGER DEFAULT 0,
    points INTEGER DEFAULT 0,
    goals_for INTEGER DEFAULT 0,
    goals_against INTEGER DEFAULT 0,
    power_play_percentage DECIMAL(5,2) DEFAULT 0,
    penalty_kill_percentage DECIMAL(5,2) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS predictions (
    id SERIAL PRIMARY KEY,
    model_name VARCHAR(100) NOT NULL,
    prediction_type VARCHAR(50) NOT NULL,
    input_data JSONB,
    prediction_result JSONB,
    confidence_score DECIMAL(5,4),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS graphs (
    id SERIAL PRIMARY KEY,
    graph_type VARCHAR(50) NOT NULL,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    data_config JSONB,
    graph_data JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_players_team_id ON players(team_id);
CREATE INDEX IF NOT EXISTS idx_games_season ON games(season);
CREATE INDEX IF NOT EXISTS idx_games_home_team ON games(home_team_id);
CREATE INDEX IF NOT EXISTS idx_games_away_team ON games(away_team_id);
CREATE INDEX IF NOT EXISTS idx_player_stats_player_id ON player_stats(player_id);
CREATE INDEX IF NOT EXISTS idx_player_stats_game_id ON player_stats(game_id);
CREATE INDEX IF NOT EXISTS idx_team_stats_team_id ON team_stats(team_id);
CREATE INDEX IF NOT EXISTS idx_team_stats_season ON team_stats(season);

-- Insert sample NHL teams
INSERT INTO teams (team_id, name, abbreviation, city, division, conference) VALUES
(1, 'Boston Bruins', 'BOS', 'Boston', 'Atlantic', 'Eastern'),
(2, 'Buffalo Sabres', 'BUF', 'Buffalo', 'Atlantic', 'Eastern'),
(3, 'Detroit Red Wings', 'DET', 'Detroit', 'Atlantic', 'Eastern'),
(4, 'Florida Panthers', 'FLA', 'Sunrise', 'Atlantic', 'Eastern'),
(5, 'Montreal Canadiens', 'MTL', 'Montreal', 'Atlantic', 'Eastern'),
(6, 'Ottawa Senators', 'OTT', 'Ottawa', 'Atlantic', 'Eastern'),
(7, 'Tampa Bay Lightning', 'TBL', 'Tampa Bay', 'Atlantic', 'Eastern'),
(8, 'Toronto Maple Leafs', 'TOR', 'Toronto', 'Atlantic', 'Eastern'),
(9, 'Carolina Hurricanes', 'CAR', 'Raleigh', 'Metropolitan', 'Eastern'),
(10, 'Columbus Blue Jackets', 'CBJ', 'Columbus', 'Metropolitan', 'Eastern'),
(11, 'New Jersey Devils', 'NJD', 'Newark', 'Metropolitan', 'Eastern'),
(12, 'New York Islanders', 'NYI', 'New York', 'Metropolitan', 'Eastern'),
(13, 'New York Rangers', 'NYR', 'New York', 'Metropolitan', 'Eastern'),
(14, 'Philadelphia Flyers', 'PHI', 'Philadelphia', 'Metropolitan', 'Eastern'),
(15, 'Pittsburgh Penguins', 'PIT', 'Pittsburgh', 'Metropolitan', 'Eastern'),
(16, 'Washington Capitals', 'WSH', 'Washington', 'Metropolitan', 'Eastern'),
(17, 'Arizona Coyotes', 'ARI', 'Tempe', 'Central', 'Western'),
(18, 'Chicago Blackhawks', 'CHI', 'Chicago', 'Central', 'Western'),
(19, 'Colorado Avalanche', 'COL', 'Denver', 'Central', 'Western'),
(20, 'Dallas Stars', 'DAL', 'Dallas', 'Central', 'Western'),
(21, 'Minnesota Wild', 'MIN', 'Saint Paul', 'Central', 'Western'),
(22, 'Nashville Predators', 'NSH', 'Nashville', 'Central', 'Western'),
(23, 'St. Louis Blues', 'STL', 'St. Louis', 'Central', 'Western'),
(24, 'Winnipeg Jets', 'WPG', 'Winnipeg', 'Central', 'Western'),
(25, 'Anaheim Ducks', 'ANA', 'Anaheim', 'Pacific', 'Western'),
(26, 'Calgary Flames', 'CGY', 'Calgary', 'Pacific', 'Western'),
(27, 'Edmonton Oilers', 'EDM', 'Edmonton', 'Pacific', 'Western'),
(28, 'Los Angeles Kings', 'LAK', 'Los Angeles', 'Pacific', 'Western'),
(29, 'San Jose Sharks', 'SJS', 'San Jose', 'Pacific', 'Western'),
(30, 'Seattle Kraken', 'SEA', 'Seattle', 'Pacific', 'Western'),
(31, 'Vancouver Canucks', 'VAN', 'Vancouver', 'Pacific', 'Western'),
(32, 'Vegas Golden Knights', 'VGK', 'Las Vegas', 'Pacific', 'Western')
ON CONFLICT (team_id) DO NOTHING;
