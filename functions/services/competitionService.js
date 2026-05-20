const competitionRepository = require("../repositories/competitionRepository");

const defaultOutcomeData = {
  goals: 0,
  wins: 0,
  draws: 0,
  losses: 0,
};

async function getTeamsWithOutcomeData(isLiveRequest) {
  const fixtures = await competitionRepository.getFixtures();
  const teams = await competitionRepository.getTeams();

  const teamsWithOutcomeData = {};

  teams
    .sort((a, b) => (a.name < b.name ? -1 : 1))
    .forEach(({ name, crestUrl, isEliminated }) => {
      teamsWithOutcomeData[name] = {
        flag: crestUrl,
        isEliminated,
        ...defaultOutcomeData,
      };
    });

  fixtures
    .filter((fixture) =>
      isLiveRequest
        ? fixture.status === "FINISHED" || fixture.status === "IN_PLAY"
        : fixture.status === "FINISHED"
    )
    .forEach((fixture) => {
      const homeGoals = fixture.score.fullTime.home;
      const awayGoals = fixture.score.fullTime.away;

      // Full time score includes penalty shootout.
      // Shootout goals do not count towards total.
      if (fixture.score.duration === "PENALTY_SHOOTOUT") {
        teamsWithOutcomeData[fixture.homeTeam.name].goals +=
          homeGoals - fixture.score.penalties.home;
        teamsWithOutcomeData[fixture.awayTeam.name].goals +=
          awayGoals - fixture.score.penalties.away;
      } else {
        teamsWithOutcomeData[fixture.homeTeam.name].goals += homeGoals;
        teamsWithOutcomeData[fixture.awayTeam.name].goals += awayGoals;
      }

      if (homeGoals > awayGoals) {
        teamsWithOutcomeData[fixture.homeTeam.name].wins++;
        teamsWithOutcomeData[fixture.awayTeam.name].losses++;
      } else if (awayGoals > homeGoals) {
        teamsWithOutcomeData[fixture.awayTeam.name].wins++;
        teamsWithOutcomeData[fixture.homeTeam.name].losses++;
      } else if (fixture.score.penalties.home) {
        const homePenaltyGoals = fixture.score.penalties.home;
        const awayPenaltyGoals = fixture.score.penalties.away;

        if (homePenaltyGoals > awayPenaltyGoals) {
          teamsWithOutcomeData[fixture.homeTeam.name].wins++;
          teamsWithOutcomeData[fixture.awayTeam.name].losses++;
        } else {
          teamsWithOutcomeData[fixture.awayTeam.name].wins++;
          teamsWithOutcomeData[fixture.homeTeam.name].losses++;
        }
      } else {
        teamsWithOutcomeData[fixture.homeTeam.name].draws++;
        teamsWithOutcomeData[fixture.awayTeam.name].draws++;
      }
    });

  return teamsWithOutcomeData;
}

async function updateTeam(name, delta) {
  await competitionRepository.updateTeam(name, delta);
}

module.exports = {
  getFixtures: competitionRepository.getFixtures,
  getTeamsWithOutcomeData,
  updateTeam,
};
