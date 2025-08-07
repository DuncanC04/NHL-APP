const express = require('express');
const { Pool } = require('pg');
const router = express.Router();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://nhl_user:nhl_password@localhost:5432/nhl_data',
});

// Get all players
router.get('/', async (req, res) => {
  try {
    const { limit = 50, offset = 0, team_id, position } = req.query;
    
    let query = `
      SELECT p.*, t.name as team_name, t.abbreviation as team_abbreviation
      FROM players p
      LEFT JOIN teams t ON p.team_id = t.team_id
      WHERE 1=1
    `;
    let params = [];
    let paramCount = 0;
    
    if (team_id) {
      paramCount++;
      query += ` AND p.team_id = $${paramCount}`;
      params.push(team_id);
    }
    
    if (position) {
      paramCount++;
      query += ` AND p.position = $${paramCount}`;
      params.push(position);
    }
    
    query += ` ORDER BY p.name LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}`;
    params.push(parseInt(limit), parseInt(offset));
    
    const { rows } = await pool.query(query, params);
    res.json(rows);
  } catch (error) {
    console.error('Error fetching players:', error);
    res.status(500).json({ error: 'Failed to fetch players' });
  }
});

// Get player by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { rows } = await pool.query(
      `SELECT p.*, t.name as team_name, t.abbreviation as team_abbreviation
       FROM players p
       LEFT JOIN teams t ON p.team_id = t.team_id
       WHERE p.player_id = $1`,
      [id]
    );
    
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Player not found' });
    }
    
    res.json(rows[0]);
  } catch (error) {
    console.error('Error fetching player:', error);
    res.status(500).json({ error: 'Failed to fetch player' });
  }
});

// Get player statistics
router.get('/:id/stats', async (req, res) => {
  try {
    const { id } = req.params;
    const { season, limit = 50 } = req.query;
    
    let query = `
      SELECT ps.*, g.game_date, g.season, g.game_type,
             ht.name as home_team_name, at.name as away_team_name
      FROM player_stats ps
      JOIN games g ON ps.game_id = g.game_id
      JOIN teams ht ON g.home_team_id = ht.team_id
      JOIN teams at ON g.away_team_id = at.team_id
      WHERE ps.player_id = $1
    `;
    let params = [id];
    let paramCount = 1;
    
    if (season) {
      paramCount++;
      query += ` AND g.season = $${paramCount}`;
      params.push(season);
    }
    
    query += ` ORDER BY g.game_date DESC LIMIT $${paramCount + 1}`;
    params.push(parseInt(limit));
    
    const { rows } = await pool.query(query, params);
    res.json(rows);
  } catch (error) {
    console.error('Error fetching player stats:', error);
    res.status(500).json({ error: 'Failed to fetch player statistics' });
  }
});

// Get player season summary
router.get('/:id/summary', async (req, res) => {
  try {
    const { id } = req.params;
    const { season } = req.query;
    
    let query = `
      SELECT 
        COUNT(*) as games_played,
        SUM(goals) as total_goals,
        SUM(assists) as total_assists,
        SUM(points) as total_points,
        SUM(plus_minus) as total_plus_minus,
        SUM(penalty_minutes) as total_penalty_minutes,
        SUM(shots) as total_shots,
        SUM(hits) as total_hits,
        SUM(blocks) as total_blocks,
        SUM(time_on_ice) as total_time_on_ice,
        AVG(CAST(goals AS DECIMAL)) as avg_goals_per_game,
        AVG(CAST(assists AS DECIMAL)) as avg_assists_per_game,
        AVG(CAST(points AS DECIMAL)) as avg_points_per_game
      FROM player_stats ps
      JOIN games g ON ps.game_id = g.game_id
      WHERE ps.player_id = $1
    `;
    let params = [id];
    
    if (season) {
      query += ' AND g.season = $2';
      params.push(season);
    }
    
    const { rows } = await pool.query(query, params);
    res.json(rows[0]);
  } catch (error) {
    console.error('Error fetching player summary:', error);
    res.status(500).json({ error: 'Failed to fetch player summary' });
  }
});

// Search players
router.get('/search/:query', async (req, res) => {
  try {
    const { query } = req.params;
    const { limit = 20 } = req.query;
    
    const { rows } = await pool.query(
      `SELECT p.*, t.name as team_name, t.abbreviation as team_abbreviation
       FROM players p
       LEFT JOIN teams t ON p.team_id = t.team_id
       WHERE p.name ILIKE $1 OR t.name ILIKE $1
       ORDER BY p.name
       LIMIT $2`,
      [`%${query}%`, parseInt(limit)]
    );
    
    res.json(rows);
  } catch (error) {
    console.error('Error searching players:', error);
    res.status(500).json({ error: 'Failed to search players' });
  }
});

module.exports = router;
