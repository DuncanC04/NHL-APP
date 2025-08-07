const express = require('express');
const { Pool } = require('pg');
const router = express.Router();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://nhl_user:nhl_password@localhost:5432/nhl_data',
});

// Get team standings
router.get('/standings', async (req, res) => {
  try {
    const { season = 2023 } = req.query;
    
    const { rows } = await pool.query(
      `SELECT 
         t.team_id,
         t.name,
         t.abbreviation,
         t.division,
         t.conference,
         ts.games_played,
         ts.wins,
         ts.losses,
         ts.overtime_losses,
         ts.points,
         ts.goals_for,
         ts.goals_against,
         (ts.goals_for - ts.goals_against) as goal_differential,
         CASE 
           WHEN ts.games_played > 0 THEN ROUND((ts.wins::DECIMAL / ts.games_played) * 100, 2)
           ELSE 0 
         END as win_percentage
       FROM teams t
       LEFT JOIN team_stats ts ON t.team_id = ts.team_id AND ts.season = $1
       ORDER BY ts.points DESC NULLS LAST, ts.wins DESC NULLS LAST`
      , [season]
    );
    
    res.json(rows);
  } catch (error) {
    console.error('Error fetching standings:', error);
    res.status(500).json({ error: 'Failed to fetch standings' });
  }
});

// Get player leaderboard
router.get('/leaderboard', async (req, res) => {
  try {
    const { season, stat = 'points', limit = 20 } = req.query;
    
    let query = `
      SELECT 
        p.player_id,
        p.name,
        p.position,
        t.name as team_name,
        t.abbreviation as team_abbreviation,
        COUNT(ps.game_id) as games_played,
        SUM(ps.goals) as total_goals,
        SUM(ps.assists) as total_assists,
        SUM(ps.points) as total_points,
        SUM(ps.plus_minus) as total_plus_minus,
        SUM(ps.shots) as total_shots,
        SUM(ps.hits) as total_hits,
        SUM(ps.blocks) as total_blocks,
        AVG(CAST(ps.goals AS DECIMAL)) as avg_goals_per_game,
        AVG(CAST(ps.assists AS DECIMAL)) as avg_assists_per_game,
        AVG(CAST(ps.points AS DECIMAL)) as avg_points_per_game
      FROM players p
      JOIN player_stats ps ON p.player_id = ps.player_id
      JOIN games g ON ps.game_id = g.game_id
      JOIN teams t ON p.team_id = t.team_id
      WHERE 1=1
    `;
    let params = [];
    let paramCount = 0;
    
    if (season) {
      paramCount++;
      query += ` AND g.season = $${paramCount}`;
      params.push(season);
    }
    
    query += `
      GROUP BY p.player_id, p.name, p.position, t.name, t.abbreviation
      HAVING COUNT(ps.game_id) >= 10
      ORDER BY total_${stat} DESC
      LIMIT $${paramCount + 1}
    `;
    params.push(parseInt(limit));
    
    const { rows } = await pool.query(query, params);
    res.json(rows);
  } catch (error) {
    console.error('Error fetching leaderboard:', error);
    res.status(500).json({ error: 'Failed to fetch leaderboard' });
  }
});

// Get team performance trends
router.get('/team-trends/:team_id', async (req, res) => {
  try {
    const { team_id } = req.params;
    const { season, games = 20 } = req.query;
    
    let query = `
      SELECT 
        g.game_date,
        g.home_team_id,
        g.away_team_id,
        g.home_score,
        g.away_score,
        CASE 
          WHEN g.home_team_id = $1 THEN g.home_score
          ELSE g.away_score
        END as team_score,
        CASE 
          WHEN g.away_team_id = $1 THEN g.home_score
          ELSE g.away_score
        END as opponent_score,
        CASE 
          WHEN (g.home_team_id = $1 AND g.home_score > g.away_score) OR
               (g.away_team_id = $1 AND g.away_score > g.home_score) THEN 'W'
          WHEN (g.home_team_id = $1 AND g.home_score < g.away_score) OR
               (g.away_team_id = $1 AND g.away_score < g.home_score) THEN 'L'
          ELSE 'OT'
        END as result
      FROM games g
      WHERE (g.home_team_id = $1 OR g.away_team_id = $1)
    `;
    let params = [team_id];
    let paramCount = 1;
    
    if (season) {
      paramCount++;
      query += ` AND g.season = $${paramCount}`;
      params.push(season);
    }
    
    query += ` ORDER BY g.game_date DESC LIMIT $${paramCount + 1}`;
    params.push(parseInt(games));
    
    const { rows } = await pool.query(query, params);
    res.json(rows);
  } catch (error) {
    console.error('Error fetching team trends:', error);
    res.status(500).json({ error: 'Failed to fetch team trends' });
  }
});

// Get head-to-head statistics
router.get('/head-to-head/:team1/:team2', async (req, res) => {
  try {
    const { team1, team2 } = req.params;
    const { season } = req.query;
    
    let query = `
      SELECT 
        g.game_date,
        g.home_team_id,
        g.away_team_id,
        g.home_score,
        g.away_score,
        ht.name as home_team_name,
        at.name as away_team_name,
        CASE 
          WHEN g.home_score > g.away_score THEN ht.name
          WHEN g.away_score > g.home_score THEN at.name
          ELSE 'Tie'
        END as winner
      FROM games g
      JOIN teams ht ON g.home_team_id = ht.team_id
      JOIN teams at ON g.away_team_id = at.team_id
      WHERE (g.home_team_id = $1 AND g.away_team_id = $2) OR
            (g.home_team_id = $2 AND g.away_team_id = $1)
    `;
    let params = [team1, team2];
    let paramCount = 2;
    
    if (season) {
      paramCount++;
      query += ` AND g.season = $${paramCount}`;
      params.push(season);
    }
    
    query += ' ORDER BY g.game_date DESC';
    
    const { rows } = await pool.query(query, params);
    
    // Calculate summary statistics
    const team1Wins = rows.filter(game => 
      (game.home_team_id == team1 && game.home_score > game.away_score) ||
      (game.away_team_id == team1 && game.away_score > game.home_score)
    ).length;
    
    const team2Wins = rows.filter(game => 
      (game.home_team_id == team2 && game.home_score > game.away_score) ||
      (game.away_team_id == team2 && game.away_score > game.home_score)
    ).length;
    
    const ties = rows.length - team1Wins - team2Wins;
    
    res.json({
      games: rows,
      summary: {
        total_games: rows.length,
        team1_wins: team1Wins,
        team2_wins: team2Wins,
        ties: ties
      }
    });
  } catch (error) {
    console.error('Error fetching head-to-head stats:', error);
    res.status(500).json({ error: 'Failed to fetch head-to-head statistics' });
  }
});

// Get season statistics summary
router.get('/season-summary/:season', async (req, res) => {
  try {
    const { season } = req.params;
    
    const { rows } = await pool.query(
      `SELECT 
         COUNT(*) as total_games,
         COUNT(DISTINCT home_team_id) as teams_played,
         AVG(home_score + away_score) as avg_goals_per_game,
         MAX(home_score + away_score) as highest_scoring_game,
         MIN(home_score + away_score) as lowest_scoring_game
       FROM games
       WHERE season = $1`,
      [season]
    );
    
    res.json(rows[0]);
  } catch (error) {
    console.error('Error fetching season summary:', error);
    res.status(500).json({ error: 'Failed to fetch season summary' });
  }
});

module.exports = router;
