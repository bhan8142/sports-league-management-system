// League standings calculator

export function calculateStandings(teams, matches, leagueId) {
  // Filter teams and completed matches for this league
  const leagueTeams = teams.filter(t => t.leagueId === leagueId);
  const completedMatches = matches.filter(
    m => m.leagueId === leagueId && m.status === 'Completed'
  );

  // Build standings map
  const standings = {};
  leagueTeams.forEach(team => {
    standings[team.id] = {
      teamId: team.id,
      played: 0,
      won: 0,
      drawn: 0,
      lost: 0,
      goalsFor: 0,
      goalsAgainst: 0,
      goalDifference: 0,
      points: 0,
    };
  });

  completedMatches.forEach(match => {
    const { homeTeamId, awayTeamId, homeScore, awayScore } = match;
    if (homeScore === null || awayScore === null) return;

    // Home team
    if (standings[homeTeamId]) {
      standings[homeTeamId].played += 1;
      standings[homeTeamId].goalsFor += homeScore;
      standings[homeTeamId].goalsAgainst += awayScore;
      if (homeScore > awayScore) {
        standings[homeTeamId].won += 1;
        standings[homeTeamId].points += 3;
      } else if (homeScore === awayScore) {
        standings[homeTeamId].drawn += 1;
        standings[homeTeamId].points += 1;
      } else {
        standings[homeTeamId].lost += 1;
      }
      standings[homeTeamId].goalDifference = standings[homeTeamId].goalsFor - standings[homeTeamId].goalsAgainst;
    }

    // Away team
    if (standings[awayTeamId]) {
      standings[awayTeamId].played += 1;
      standings[awayTeamId].goalsFor += awayScore;
      standings[awayTeamId].goalsAgainst += homeScore;
      if (awayScore > homeScore) {
        standings[awayTeamId].won += 1;
        standings[awayTeamId].points += 3;
      } else if (awayScore === homeScore) {
        standings[awayTeamId].drawn += 1;
        standings[awayTeamId].points += 1;
      } else {
        standings[awayTeamId].lost += 1;
      }
      standings[awayTeamId].goalDifference = standings[awayTeamId].goalsFor - standings[awayTeamId].goalsAgainst;
    }
  });

  // Sort: points desc, goalDifference desc, goalsFor desc
  return Object.values(standings).sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.goalDifference !== a.goalDifference) return b.goalDifference - a.goalDifference;
    return b.goalsFor - a.goalsFor;
  });
}
