# NHL Data Analysis Application

A comprehensive web application for analyzing NHL data, creating graphs, and building prediction models using modern technologies.

## 🏆 Features

- **📊 Data Visualization**: Interactive graphs and charts for NHL statistics
- **🤖 Machine Learning**: Prediction models for game outcomes, player performance, and team analysis
- **📈 Real-time Analytics**: Live NHL data integration and analysis
- **🎨 Modern UI**: Beautiful React frontend with TailwindCSS
- **🏗️ Scalable Architecture**: Microservices with Node.js and Python APIs
- **🐳 Containerized**: Full Docker support for easy deployment

## 🛠️ Tech Stack

### Frontend
- **React 18** - Modern UI framework
- **TailwindCSS** - Utility-first CSS framework
- **Lucide React** - Beautiful icons
- **Axios** - HTTP client
- **React Router** - Client-side routing

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **PostgreSQL** - Primary database
- **pg** - PostgreSQL client
- **CORS** - Cross-origin resource sharing
- **Helmet** - Security middleware

### Machine Learning & Analytics
- **Python 3.9** - ML runtime
- **FastAPI** - Modern Python web framework
- **pandas** - Data manipulation
- **scikit-learn** - Machine learning
- **plotly** - Interactive plotting
- **matplotlib** - Static plotting
- **seaborn** - Statistical visualization

### Infrastructure
- **Docker** - Containerization
- **Docker Compose** - Multi-container orchestration
- **PostgreSQL 15** - Database

## 🚀 Quick Start

### Prerequisites
- Docker and Docker Compose
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd nhl-app
   ```

2. **Data Setup** (Required for full functionality)
   
   The application requires NHL data files to function properly. You'll need to download these from MoneyPuck.com:
   
   **📋 [Detailed Data Setup Guide](DATA_SETUP.md)**
   
   **Quick Steps:**
   
   **Step 1: Download Data from MoneyPuck.com**
   
   Visit [MoneyPuck.com](https://moneypuck.com/data.htm) and download the following CSV files:
   
   - **skaters.csv** - Player statistics and advanced metrics
   - **goalies.csv** - Goaltender statistics and performance data
   - **teams.csv** - Team information and standings
   - **lines.csv** - Line combinations and performance data
   
   **Step 2: Place Data Files**
   
   Create a `Data_CSV` directory in your project root and place the downloaded files there:
   ```bash
   mkdir Data_CSV
   # Copy your downloaded CSV files to Data_CSV/
   ```
   
   **Step 3: Run Data Ingestion**
   
   ```bash
   # Start the application first
   docker-compose up -d
   
   # Copy data ingestion scripts to the container
   docker cp docker_data_ingestion.py nhl_ml_api:/app/
   docker cp Data_CSV/ nhl_ml_api:/app/
   
   # Run data ingestion
   docker exec nhl_ml_api python docker_data_ingestion.py
   ```
   
   **Alternative: Quick Setup with Sample Data**
   
   If you want to test the application immediately without downloading data:
   ```bash
   # The application will work with sample data, but with limited functionality
   docker-compose up --build
   ```

3. **Run the setup script**
   ```bash
   chmod +x setup.sh
   ./setup.sh
   ```

4. **Or manually start with Docker**
   ```bash
   docker-compose up --build
   ```

5. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000
   - ML API: http://localhost:8000
   - Database: localhost:5432

## 📁 Project Structure

```
nhl-app/
├── frontend/                 # React application
│   ├── src/
│   │   ├── components/       # Reusable components
│   │   ├── pages/           # Page components
│   │   ├── App.js           # Main app component
│   │   └── App.css          # Global styles
│   ├── package.json         # Frontend dependencies
│   ├── tailwind.config.js   # TailwindCSS config
│   └── Dockerfile           # Frontend container
├── backend/                  # Node.js API
│   ├── routes/              # API routes
│   │   ├── teams.js         # Team endpoints
│   │   ├── players.js       # Player endpoints
│   │   ├── games.js         # Game endpoints
│   │   └── analytics.js     # Analytics endpoints
│   ├── server.js            # Main server file
│   ├── package.json         # Backend dependencies
│   └── Dockerfile           # Backend container
├── ml-api/                   # Python ML/Graphing API
│   ├── models/              # ML models and graph generators
│   │   ├── prediction_models.py
│   │   └── graph_generator.py
│   ├── database/            # Database connection utilities
│   ├── main.py              # FastAPI application
│   ├── requirements.txt     # Python dependencies
│   └── Dockerfile           # ML API container
├── database/                 # Database setup
│   └── init.sql             # Database schema and initial data
├── Data_CSV/                 # NHL data files (not included in repo)
│   ├── skaters.csv          # Player statistics (download from MoneyPuck.com)
│   ├── goalies.csv          # Goaltender statistics (download from MoneyPuck.com)
│   ├── teams.csv            # Team information (download from MoneyPuck.com)
│   └── lines.csv            # Line combinations (download from MoneyPuck.com)
├── docker-compose.yml        # Multi-container orchestration
├── setup.sh                  # Automated setup script
├── DATA_SETUP.md            # Detailed data setup instructions
└── README.md                # This file
```

**Note**: The `Data_CSV/` directory and its contents are excluded from this repository to keep the repository size manageable. See [DATA_SETUP.md](DATA_SETUP.md) for instructions on downloading the required data files from MoneyPuck.com.

## 🔌 API Endpoints

### Backend API (Node.js) - Port 5000

#### Teams
- `GET /api/teams` - Get all teams
- `GET /api/teams/:id` - Get team by ID
- `GET /api/teams/:id/stats` - Get team statistics
- `GET /api/teams/:id/players` - Get team players
- `GET /api/teams/conference/:conference` - Get teams by conference
- `GET /api/teams/division/:division` - Get teams by division

#### Players
- `GET /api/players` - Get all players
- `GET /api/players/:id` - Get player by ID
- `GET /api/players/:id/stats` - Get player statistics
- `GET /api/players/:id/summary` - Get player season summary
- `GET /api/players/search/:query` - Search players

#### Games
- `GET /api/games` - Get all games
- `GET /api/games/:id` - Get game by ID
- `GET /api/games/:id/stats` - Get game statistics
- `GET /api/games/date-range` - Get games by date range
- `GET /api/games/recent/:count` - Get recent games

#### Analytics
- `GET /api/analytics/standings` - Get team standings
- `GET /api/analytics/leaderboard` - Get player leaderboard
- `GET /api/analytics/team-trends/:team_id` - Get team trends
- `GET /api/analytics/head-to-head/:team1/:team2` - Get head-to-head stats
- `GET /api/analytics/season-summary/:season` - Get season summary

### ML API (Python) - Port 8000

#### Predictions
- `POST /predict` - Make predictions
- `GET /models` - List available models

#### Graphs
- `POST /graph` - Generate graphs
- `GET /models` - List graph types

#### Analysis
- `GET /team-analysis/{team_id}` - Team analysis
- `GET /player-analysis/{player_id}` - Player analysis

## 🎯 Key Features

### Data Visualization
- Interactive bar charts, line charts, pie charts
- Scatter plots, heatmaps, box plots
- Real-time data updates
- Customizable chart configurations

### Machine Learning
- Game outcome predictions
- Player performance forecasting
- Team standings predictions
- Goal and assist predictions

### Analytics
- Team performance trends
- Player statistics analysis
- Head-to-head comparisons
- Season summaries

### User Interface
- Modern, responsive design
- Mobile-friendly interface
- Intuitive navigation
- Real-time data display

## 🐳 Docker Commands

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop all services
docker-compose down

# Rebuild and start
docker-compose up --build

# View running containers
docker-compose ps

# Access specific service logs
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f ml-api
```

## 🔧 Development

### Local Development Setup

1. **Install dependencies**
   ```bash
   # Frontend
   cd frontend && npm install
   
   # Backend
   cd backend && npm install
   
   # ML API
   cd ml-api && pip install -r requirements.txt
   ```

2. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

3. **Start services individually**
   ```bash
   # Database
   docker-compose up postgres
   
   # Backend
   cd backend && npm run dev
   
   # ML API
   cd ml-api && python main.py
   
   # Frontend
   cd frontend && npm start
   ```

### Adding New Features

1. **New API Endpoints**
   - Add routes in `backend/routes/`
   - Update `backend/server.js`

2. **New ML Models**
   - Add models in `ml-api/models/`
   - Update `ml-api/main.py`

3. **New Frontend Pages**
   - Add pages in `frontend/src/pages/`
   - Update routing in `frontend/src/App.js`

## 📊 Database Schema

The application uses PostgreSQL with the following main tables:
- `teams` - NHL team information
- `players` - Player data and statistics
- `games` - Game results and schedules
- `player_stats` - Individual player game statistics
- `team_stats` - Team season statistics
- `predictions` - ML prediction results
- `graphs` - Generated graph data

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

If you encounter any issues:

1. Check the [Issues](https://github.com/your-repo/issues) page
2. Review the Docker logs: `docker-compose logs -f`
3. Ensure all services are running: `docker-compose ps`
4. Verify environment variables are set correctly

## 🎉 Acknowledgments

- NHL for providing the data structure inspiration
- React and Node.js communities for excellent documentation
- FastAPI for the modern Python web framework
- Docker for containerization technology

---

**Happy analyzing! 🏒📊**
