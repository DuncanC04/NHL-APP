from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import uvicorn
import os
from dotenv import load_dotenv
import pandas as pd
import numpy as np
from typing import List, Dict, Any, Optional
import json
from datetime import datetime

from models.prediction_models import PredictionModels
from models.graph_generator import GraphGenerator
from database.connection import get_database_connection

load_dotenv()

app = FastAPI(
    title="NHL ML/Graphing API",
    description="Machine Learning and Graphing API for NHL Data Analysis",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize models
prediction_models = PredictionModels()
graph_generator = GraphGenerator()

@app.get("/")
async def root():
    return {
        "message": "NHL ML/Graphing API",
        "version": "1.0.0",
        "endpoints": {
            "health": "/health",
            "predict": "/predict",
            "graph": "/graph",
            "models": "/models"
        }
    }

@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "timestamp": datetime.now().isoformat(),
        "service": "NHL ML/Graphing API"
    }

@app.get("/models")
async def list_models():
    """List available prediction models"""
    return {
        "prediction_models": prediction_models.list_models(),
        "graph_types": graph_generator.list_graph_types()
    }

@app.post("/predict")
async def make_prediction(request: Dict[str, Any]):
    """
    Make predictions using various ML models
    """
    try:
        model_type = request.get("model_type", "game_outcome")
        input_data = request.get("input_data", {})
        
        if model_type not in prediction_models.list_models():
            raise HTTPException(status_code=400, detail=f"Model type {model_type} not available")
        
        prediction = prediction_models.predict(model_type, input_data)
        
        return {
            "model_type": model_type,
            "prediction": prediction,
            "timestamp": datetime.now().isoformat()
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/graph")
async def generate_graph(request: Dict[str, Any]):
    """
    Generate graphs and visualizations
    """
    try:
        graph_type = request.get("graph_type", "bar")
        data_config = request.get("data_config", {})
        
        if graph_type not in graph_generator.list_graph_types():
            raise HTTPException(status_code=400, detail=f"Graph type {graph_type} not available")
        
        graph_data = graph_generator.generate_graph(graph_type, data_config)
        
        return {
            "graph_type": graph_type,
            "graph_data": graph_data,
            "timestamp": datetime.now().isoformat()
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/team-analysis/{team_id}")
async def team_analysis(team_id: int, season: Optional[int] = None):
    """
    Generate comprehensive team analysis
    """
    try:
        conn = get_database_connection()
        
        # Get team data
        team_query = "SELECT * FROM teams WHERE team_id = %s"
        team_data = pd.read_sql(team_query, conn, params=[team_id])
        
        if team_data.empty:
            raise HTTPException(status_code=404, detail="Team not found")
        
        # Get team statistics
        stats_query = """
        SELECT * FROM team_stats 
        WHERE team_id = %s
        """
        params = [team_id]
        if season:
            stats_query += " AND season = %s"
            params.append(season)
        
        team_stats = pd.read_sql(stats_query, conn, params=params)
        
        # Get recent games
        games_query = """
        SELECT g.*, ht.name as home_team_name, at.name as away_team_name
        FROM games g
        JOIN teams ht ON g.home_team_id = ht.team_id
        JOIN teams at ON g.away_team_id = at.team_id
        WHERE (g.home_team_id = %s OR g.away_team_id = %s)
        """
        params = [team_id, team_id]
        if season:
            games_query += " AND g.season = %s"
            params.append(season)
        
        games_query += " ORDER BY g.game_date DESC LIMIT 20"
        recent_games = pd.read_sql(games_query, conn, params=params)
        
        conn.close()
        
        # Generate analysis
        analysis = {
            "team_info": team_data.to_dict('records')[0],
            "statistics": team_stats.to_dict('records') if not team_stats.empty else [],
            "recent_games": recent_games.to_dict('records'),
            "trends": prediction_models.analyze_team_trends(recent_games, team_id)
        }
        
        return analysis
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/player-analysis/{player_id}")
async def player_analysis(player_id: int, season: Optional[int] = None):
    """
    Generate comprehensive player analysis
    """
    try:
        conn = get_database_connection()
        
        # Get player data
        player_query = """
        SELECT p.*, t.name as team_name, t.abbreviation as team_abbreviation
        FROM players p
        LEFT JOIN teams t ON p.team_id = t.team_id
        WHERE p.player_id = %s
        """
        player_data = pd.read_sql(player_query, conn, params=[player_id])
        
        if player_data.empty:
            raise HTTPException(status_code=404, detail="Player not found")
        
        # Get player statistics
        stats_query = """
        SELECT ps.*, g.game_date, g.season, g.game_type
        FROM player_stats ps
        JOIN games g ON ps.game_id = g.game_id
        WHERE ps.player_id = %s
        """
        params = [player_id]
        if season:
            stats_query += " AND g.season = %s"
            params.append(season)
        
        stats_query += " ORDER BY g.game_date DESC"
        player_stats = pd.read_sql(stats_query, conn, params=params)
        
        conn.close()
        
        # Generate analysis
        analysis = {
            "player_info": player_data.to_dict('records')[0],
            "statistics": player_stats.to_dict('records'),
            "performance_trends": prediction_models.analyze_player_trends(player_stats),
            "predictions": prediction_models.predict_player_performance(player_stats)
        }
        
        return analysis
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True
    )
