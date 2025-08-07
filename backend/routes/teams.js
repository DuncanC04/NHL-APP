const express = require('express');
const { Pool } = require('pg');
const router = express.Router();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://nhl_user:nhl_password@localhost:5432/nhl_data',
});

// Get all teams
router.get('/', async (req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT * FROM teams ORDER BY name'
    );
    res.json(rows);
  } catch (error) {
    console.error('Error fetching teams:', error);
    res.status(500).json({ error: 'Failed to fetch teams' });
  }
});

// Get team by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { rows } = await pool.query(
      'SELECT * FROM teams WHERE team_id = $1',
      [id]
    );
    
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Team not found' });
    }
    
    res.json(rows[0]);
  } catch (error) {
    console.error('Error fetching team:', error);
    res.status(500).json({ error: 'Failed to fetch team' });
  }
});

// Get team statistics
router.get('/:id/stats', async (req, res) => {
  try {
    const { id } = req.params;
    const { season } = req.query;
    
    let query = `
      SELECT * FROM team_stats 
      WHERE team_id = $1
    `;
    let params = [id];
    
    if (season) {
      query += ' AND season = $2';
      params.push(season);
    }
    
    query += ' ORDER BY season DESC';
    
    const { rows } = await pool.query(query, params);
    res.json(rows);
  } catch (error) {
    console.error('Error fetching team stats:', error);
    res.status(500).json({ error: 'Failed to fetch team statistics' });
  }
});

// Get team players
router.get('/:id/players', async (req, res) => {
  try {
    const { id } = req.params;
    const { rows } = await pool.query(
      'SELECT * FROM players WHERE team_id = $1 ORDER BY name',
      [id]
    );
    res.json(rows);
  } catch (error) {
    console.error('Error fetching team players:', error);
    res.status(500).json({ error: 'Failed to fetch team players' });
  }
});

// Get teams by conference
router.get('/conference/:conference', async (req, res) => {
  try {
    const { conference } = req.params;
    const { rows } = await pool.query(
      'SELECT * FROM teams WHERE conference = $1 ORDER BY name',
      [conference]
    );
    res.json(rows);
  } catch (error) {
    console.error('Error fetching teams by conference:', error);
    res.status(500).json({ error: 'Failed to fetch teams' });
  }
});

// Get teams by division
router.get('/division/:division', async (req, res) => {
  try {
    const { division } = req.params;
    const { rows } = await pool.query(
      'SELECT * FROM teams WHERE division = $1 ORDER BY name',
      [division]
    );
    res.json(rows);
  } catch (error) {
    console.error('Error fetching teams by division:', error);
    res.status(500).json({ error: 'Failed to fetch teams' });
  }
});

module.exports = router;
