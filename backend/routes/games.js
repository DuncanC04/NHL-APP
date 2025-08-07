const express = require('express');
const { Pool } = require('pg');
const router = express.Router();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://nhl_user:nhl_password@localhost:5432/nhl_data',
});

// Get all games
router.get('/', async (req, res) => {
  try {
    const { limit = 50, offset = 0, season, team_id, game_type } = req.query;
    
    let query = `
      SELECT g.*, 
             ht.name as home_team_name, ht.abbreviation as home_team_abbr,
             at.name as away_team_name, at.abbreviation as away_team_abbr
      FROM games g
      JOIN teams ht ON g.home_team_id = ht.team_id
      JOIN teams at ON g.away_team_id = at.team_id
      WHERE 1=1
    `;
    let params = [];
    let paramCount = 0;
    
    if (season) {
      paramCount++;
      query += ` AND g.season = $${paramCount}`;
      params.push(season);
    }
    
    if (team_id) {
      paramCount++;
      query += ` AND (g.home_team_id = $${paramCount} OR g.away_team_id = $${paramCount})`;
      params.push(team_id);
    }
    
    if (game_type) {
      paramCount++;
      query += ` AND g.game_type = $${paramCount}`;
      params.push(game_type);
    }
    
    query += ` ORDER BY g.game_date DESC LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}`;
    params.push(parseInt(limit), parseInt(offset));
    
    const { rows } = await pool.query(query, params);
    res.json(rows);
  } catch (error) {
    console.error('Error fetching games:', error);
    res.status(500).json({ error: 'Failed to fetch games' });
  }
});

// Get game by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { rows } = await pool.query(
      `SELECT g.*, 
              ht.name as home_team_name, ht.abbreviation as home_team_abbr,
              at.name as away_team_name, at.abbreviation as away_team_abbr
       FROM games g
       JOIN teams ht ON g.home_team_id = ht.team_id
       JOIN teams at ON g.away_team_id = at.team_id
       WHERE g.game_id = $1`,
      [id]
    );
    
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Game not found' });
    }
    
    res.json(rows[0]);
  } catch (error) {
    console.error('Error fetching game:', error);
    res.status(500).json({ error: 'Failed to fetch game' });
  }
});

// Get game statistics
router.get('/:id/stats', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Get player stats for the game
    const { rows: playerStats } = await pool.query(
      `SELECT ps.*, p.name as player_name, p.position, t.name as team_name
       FROM player_stats ps
       JOIN players p ON ps.player_id = p.player_id
       JOIN teams t ON ps.team_id = t.team_id
       WHERE ps.game_id = $1
       ORDER BY ps.points DESC, ps.goals DESC`,
      [id]
    );
    
    // Get team stats for the game
    const { rows: teamStats } = await pool.query(
      `SELECT 
         team_id,
         SUM(goals) as total_goals,
         SUM(assists) as total_assists,
         SUM(points) as total_points,
         SUM(shots) as total_shots,
         SUM(hits) as total_hits,
         SUM(blocks) as total_blocks,
         SUM(penalty_minutes) as total_penalty_minutes
       FROM player_stats
       WHERE game_id = $1
       GROUP BY team_id`,
      [id]
    );
    
    res.json({
      player_stats: playerStats,
      team_stats: teamStats
    });
  } catch (error) {
    console.error('Error fetching game stats:', error);
    res.status(500).json({ error: 'Failed to fetch game statistics' });
  }
});

// Get games by date range
router.get('/date-range', async (req, res) => {
  try {
    const { start_date, end_date, limit = 100 } = req.query;
    
    if (!start_date || !end_date) {
      return res.status(400).json({ error: 'Start date and end date are required' });
    }
    
    const { rows } = await pool.query(
      `SELECT g.*, 
              ht.name as home_team_name, ht.abbreviation as home_team_abbr,
              at.name as away_team_name, at.abbreviation as away_team_abbr
       FROM games g
       JOIN teams ht ON g.home_team_id = ht.team_id
       JOIN teams at ON g.away_team_id = at.team_id
       WHERE g.game_date BETWEEN $1 AND $2
       ORDER BY g.game_date DESC
       LIMIT $3`,
      [start_date, end_date, parseInt(limit)]
    );
    
    res.json(rows);
  } catch (error) {
    console.error('Error fetching games by date range:', error);
    res.status(500).json({ error: 'Failed to fetch games' });
  }
});

// Get recent games
router.get('/recent/:count', async (req, res) => {
  try {
    const { count = 10 } = req.params;
    const { rows } = await pool.query(
      `SELECT g.*, 
              ht.name as home_team_name, ht.abbreviation as home_team_abbr,
              at.name as away_team_name, at.abbreviation as away_team_abbr
       FROM games g
       JOIN teams ht ON g.home_team_id = ht.team_id
       JOIN teams at ON g.away_team_id = at.team_id
       ORDER BY g.game_date DESC
       LIMIT $1`,
      [parseInt(count)]
    );
    
    res.json(rows);
  } catch (error) {
    console.error('Error fetching recent games:', error);
    res.status(500).json({ error: 'Failed to fetch recent games' });
  }
});

module.exports = router;
