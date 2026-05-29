import React, { useState, useEffect } from "react";
import classnames from "classnames";
import "./AdminComponent.css";
import TeamAdminComponent from "./TeamAdminComponent";

const COMPETITIONS = [
  "General",
  "Newcastle",
  "Leeds",
  "Bristol",
  "London",
  "Edinburgh",
  "Glasgow",
];

const AdminComponent = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [name, setName] = useState("");
  const [goals, setGoals] = useState("");
  const [teams, setTeams] = useState({});
  const [goalTeam1, setGoalTeam1] = useState("");
  const [goalTeam2, setGoalTeam2] = useState("");
  const [outcomeTeam1, setOutcomeTeam1] = useState("");
  const [outcomeTeam2, setOutcomeTeam2] = useState("");
  const [outcomeTeam3, setOutcomeTeam3] = useState("");
  const [selectedCompetitions, setSelectedCompetitions] = useState([
    "General",
  ]);
  const [activeCompetition, setActiveCompetition] = useState("General");
  const [isValid, setIsValid] = useState(false);
  const [players, setPlayers] = useState([]);

  const getData = async (url) => {
    const response = await fetch(url);
    const json = await response.json();

    if (!response.ok) {
      throw new Error(json);
    }

    return json;
  };

  const loadData = async () => {
    setIsLoading(true);

    try {
      const [players, teams] = await Promise.all([
        getData(`/api/players`),
        getData(`/api/competition/teams`),
      ]);

      setPlayers(players);
      setTeams(teams);
    } catch (err) {
      console.log(err);
    }

    setIsLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    selectTeams();
  }, [teams]);

  useEffect(() => {
    checkIsValid();
  }, [
    name,
    goals,
    goalTeam1,
    goalTeam2,
    outcomeTeam1,
    outcomeTeam2,
    outcomeTeam3,
    selectedCompetitions,
  ]);

  const onSubmit = async () => {
    try {
      setIsLoading(true);
      await fetch("/api/players", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          goalsPredicted: Number(goals),
          competitions: selectedCompetitions,
          teams: {
            goals: [goalTeam1, goalTeam2],
            outcomes: [outcomeTeam1, outcomeTeam2, outcomeTeam3],
          },
        }),
      });
      setName("");
      setGoals("");
      setSelectedCompetitions(["General"]);
      loadData();
    } catch (error) {
      console.log(error);
    }
    setIsLoading(false);
  };

  const checkIsValid = () => {
    setIsValid(
      name.length !== 0 &&
      checkGoals() &&
      checkTeamsIsUnique() &&
      selectedCompetitions.length > 0
    );
  };

  const getPlayerCompetitions = (player) => {
    if (!Array.isArray(player.competitions) || player.competitions.length === 0) {
      return ["General"];
    }
    return player.competitions;
  };

  const getFilteredPlayers = () =>
    players.filter((player) =>
      getPlayerCompetitions(player).includes(activeCompetition)
    );

  const checkTeamsIsUnique = () => {
    let teamArray = [
      goalTeam1,
      goalTeam2,
      outcomeTeam1,
      outcomeTeam2,
      outcomeTeam3,
    ];
    return new Set(teamArray).size === 5;
  };

  const checkGoals = () => {
    return Number.isInteger(+goals) && Number.parseInt(goals, 10) >= 0;
  };

  const getTeamSelect = (value, onChange) => {
    return (
      <select value={value} onChange={onChange}>
        {Object.keys(teams).map((key) => (
          <option key={key} value={key}>
            {key}
          </option>
        ))}
      </select>
    );
  };

  const removeRandomTeam = (teams) => {
    const lowestOccurence = Math.min(...Array.from(teams.values()));
    const rarestTeams = [];
    teams.forEach((occurence, value) => {
      if (occurence === lowestOccurence) {
        rarestTeams.push(value);
      }
    });
    const index = Math.floor(Math.random() * rarestTeams.length);
    const team = rarestTeams[index];
    teams.delete(team);
    return team;
  };

  const selectTeams = () => {
    const availableTeams = new Map(
      Object.keys(teams).map((team) => [team, countTeamOccurence(team)])
    );
    setGoalTeam1(removeRandomTeam(availableTeams));
    setGoalTeam2(removeRandomTeam(availableTeams));
    setOutcomeTeam1(removeRandomTeam(availableTeams));
    setOutcomeTeam2(removeRandomTeam(availableTeams));
    setOutcomeTeam3(removeRandomTeam(availableTeams));
  };

  const countTeamOccurence = (team) => {
    let occurence = 0;
    players.forEach((player) => {
      if (
        player.teams.goals[0] === team ||
        player.teams.goals[1] === team ||
        player.teams.outcomes[0] === team ||
        player.teams.outcomes[1] === team ||
        player.teams.outcomes[2] === team
      ) {
        occurence++;
      }
    });
    return occurence;
  };

  const getAdminClassNames = () => {
    return classnames({
      isLoading,
      adminComponent: true,
    });
  };

  const onCompetitionsChange = ({ target }) => {
    const competition = target.value;

    if (target.checked) {
      setSelectedCompetitions([...selectedCompetitions, competition]);
      return;
    }

    setSelectedCompetitions(
      selectedCompetitions.filter((selected) => selected !== competition)
    );
  };

  return (
    <div className={getAdminClassNames()}>
      <div className="content">
        <div className="form-block">
          <label>Name: </label>
          <input
            value={name}
            onChange={({ target }) => setName(target.value)}
          />
        </div>
        <div className="form-block">
          <label>Total goals: </label>
          <input
            value={goals}
            onChange={({ target }) => setGoals(target.value)}
          />
        </div>
        <div className="form-block competitions-form-block">
          <label>Competitions: </label>
          <div className="competitions-checkbox-group">
            {COMPETITIONS.map((competition) => (
              <label key={competition} className="competition-checkbox">
                <input
                  type="checkbox"
                  value={competition}
                  checked={selectedCompetitions.includes(competition)}
                  onChange={onCompetitionsChange}
                />
                <span>{competition}</span>
              </label>
            ))}
          </div>
        </div>
        <div className="form-block">
          <label>Goal team 1: </label>
          {getTeamSelect(goalTeam1, ({ target }) => setGoalTeam1(target.value))}
        </div>
        <div className="form-block">
          <label>Goal team 2: </label>
          {getTeamSelect(goalTeam2, ({ target }) => setGoalTeam2(target.value))}
        </div>
        <div className="form-block">
          <label>Outcome team 1: </label>
          {getTeamSelect(outcomeTeam1, ({ target }) =>
            setOutcomeTeam1(target.value)
          )}
        </div>
        <div className="form-block">
          <label>Outcome team 2: </label>
          {getTeamSelect(outcomeTeam2, ({ target }) =>
            setOutcomeTeam2(target.value)
          )}
        </div>
        <div className="form-block">
          <label>Outcome team 3: </label>
          {getTeamSelect(outcomeTeam3, ({ target }) =>
            setOutcomeTeam3(target.value)
          )}
        </div>
        <div className="form-block">
          <button disabled={!isValid} onClick={onSubmit}>
            Submit
          </button>
        </div>
        <div className="form-block">
          <button onClick={selectTeams}>Pick teams</button>
        </div>

        <div className="competition-filter-bar">
          {COMPETITIONS.map((competition) => (
            <button
              key={competition}
              type="button"
              className={classnames("competition-filter-button", {
                selected: competition === activeCompetition,
              })}
              onClick={() => setActiveCompetition(competition)}
            >
              {competition}
            </button>
          ))}
        </div>

        <div className="filtered-players-table">
          <h2>{activeCompetition} Players</h2>
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Name</th>
                <th>Total Goals</th>
                <th>Competitions</th>
              </tr>
            </thead>
            <tbody>
              {getFilteredPlayers().map((player, index) => (
                <tr key={player.name}>
                  <td>{index + 1}</td>
                  <td>{player.name}</td>
                  <td>{player.goalsPredicted}</td>
                  <td>{getPlayerCompetitions(player).join(", ")}</td>
                </tr>
              ))}
              {getFilteredPlayers().length === 0 && (
                <tr>
                  <td colSpan="4">No players in this competition yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      <TeamAdminComponent teams={teams} onReload={loadData} />
    </div>
  );
};

export default AdminComponent;
