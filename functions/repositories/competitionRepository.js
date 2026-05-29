const fetch = require("node-fetch");
const { DateTime } = require("luxon");

const dbUtils = require("../databaseUtils");
const CONSTANTS = require("../constants");
const URL_CONSTANTS = CONSTANTS.COMPETITION_API.URL;

const db = dbUtils.getDatabase();
const fixtureRef = db.collection("competition").doc("fixtures");
const teamRef = db.collection("competition").doc("teams");
const lastLookupRef = db.collection("competition").doc("lastLookup");

/*** Private Methods ***/

async function fetchWithAuthHeader(url) {
  const apiKey = getApiKey();

  const response = await fetch(url, {
    headers: { "X-Auth-Token": apiKey },
  });
  if (!response.ok) {
    throw new Error(
      `Unexpected response fetching fixtures '${response.statusText}'`
    );
  }
  const responseData = await response.json();

  return responseData;
}

function getApiKey() {
  const apiKey = process.env.API_KEY || process.env.FOOTBALLAPI_KEY;

  if (!apiKey) {
    throw new Error(
      "Missing football-data API key. Set the API_KEY environment variable (or FOOTBALLAPI_KEY)."
    );
  }

  return apiKey;
}

async function getLastApiLookupTime() {
  const doc = await lastLookupRef.get();
  if (doc.exists) {
    return doc.data().lookupTime;
  } else {
    return null;
  }
}

async function cacheFixtures(data) {
  await fixtureRef.set({ data });
  await lastLookupRef.set({ lookupTime: DateTime.utc().toISO() });
}

async function cacheTeams(data) {
  await teamRef.set({ data });
}

/*** Public Methods ***/

async function getFixtures() {
  const lastApiLookup = await getLastApiLookupTime();
  const minutesSinceLastLookup = lastApiLookup
    ? DateTime.utc().diff(DateTime.fromISO(lastApiLookup), "minutes").toObject()
      .minutes
    : null;

  if (!minutesSinceLastLookup || minutesSinceLastLookup > 1) {
    console.log(
      "1 Minute has passed since last API lookup, updating fixtures."
    );

    const fixtureResponse = await fetchWithAuthHeader(
      `${URL_CONSTANTS.BASE}/${URL_CONSTANTS.COMPETITION_CODE}/${URL_CONSTANTS.FIXTURES}`
    );
    const fixtures = fixtureResponse.matches.map(
      ({ utcDate, status, score, homeTeam, awayTeam }) => ({
        utcDate,
        status,
        score,
        homeTeam,
        awayTeam,
      })
    );

    await cacheFixtures(fixtures);

    return fixtures;
  } else {
    console.log("Not enough time since last API call, fetching DB fixtures.");
    const fixtureDoc = await fixtureRef.get();
    return fixtureDoc.data().data;
  }
}

async function getTeams() {
  const teamDoc = await teamRef.get();
  const teams = teamDoc.exists ? [...teamDoc.data().data] : [];

  if (teams.length === 0) {
    console.log("No teams found in DB, updating from API");
    const apiTeams = await fetchWithAuthHeader(
      `${URL_CONSTANTS.BASE}/${URL_CONSTANTS.COMPETITION_CODE}/${URL_CONSTANTS.TEAMS}`
    );
    const teamsWithEliminatedStatus = apiTeams.teams.map((team) => {
      const { id, crest, name, tla } = team;
      return {
        id,
        crestUrl: crest,
        name,
        tla,
        isEliminated: false,
      };
    });
    await cacheTeams(teamsWithEliminatedStatus);
    teams.push(...teamsWithEliminatedStatus);
  }

  return teams;
}

async function updateTeam(name, delta) {
  const teams = await getTeams();
  const newTeams = teams.map((team) => {
    if (team.name === name) {
      return {
        ...team,
        ...delta,
      };
    }
    return { ...team };
  });

  await cacheTeams(newTeams);
}

module.exports = {
  getFixtures,
  getTeams,
  updateTeam,
};
