import React from "react";
import classnames from "classnames";

import Table from "./Table";

const headings = [
  { title: "#" },
  { title: "Name" },
  { title: "Goal Teams", colspan: 2 },
  { title: "Outcome Teams", colspan: 3 },
  { title: "Goals Predicted" },
  { title: "Total Points" },
];

const PlayerTable = ({ teams, rows, onHover, highlightedRanks = [] }) => {
  const isTeamEliminated = (team) => teams[team].isEliminated;
  const middlePrizeIndex = Math.floor(rows.length / 2);

  const isPrizePosition = (rowIndex) => {
    if (rows.length <= 4) {
      return rowIndex === 0;
    }

    if (rows.length <= 8) {
      return rowIndex === 0 || rowIndex === rows.length - 1;
    }

    return (
      rowIndex === 0 || rowIndex === middlePrizeIndex || rowIndex === rows.length - 1
    );
  };

  const teamClassNames = (team, allTeams) =>
    classnames({
      "team-eliminated": allTeams[team].isEliminated,
      "team-highlighted": allTeams[team].isHighlighted,
    });

  const renderTeamColumn = (cellTeams, allTeams) => {
    if (!cellTeams || cellTeams.length === 0) {
      return <span></span>;
    }

    return cellTeams.map((team) => (
      <td
        key={team}
        className={teamClassNames(team, allTeams)}
        onMouseEnter={(e) => onHover(team)}
        onMouseOut={(_) => onHover(undefined)}
      >
        {team}
      </td>
    ));
  };

  const areAllPlayerTeamsEliminated = ({ goals, outcomes }) =>
    goals.every(isTeamEliminated) && outcomes.every(isTeamEliminated);

  const isManualHighlight = (rank) => highlightedRanks.includes(rank);

  const renderRow = (row, rank, rowIndex) => {
    const classNames = classnames({
      "player-eliminated": areAllPlayerTeamsEliminated(row.teams),
      "prize-position": isPrizePosition(rowIndex),
      "manual-highlight": isManualHighlight(rank),
    });

    return (
      <tr key={row.name} className={classNames}>
        <td>{rank}</td>
        <td>{row.name}</td>
        {renderTeamColumn(row.teams.goals, teams)}
        {renderTeamColumn(row.teams.outcomes, teams)}
        <td>{row.goalsPredicted}</td>
        <td>{row.points}</td>
      </tr>
    );
  };

  return (
    <div className="player-table">
      <h2>Players</h2>
      <Table
        headings={headings}
        rows={rows}
        renderRow={(row, rank) => renderRow(row, rank, rank - 1)}
      />
    </div>
  );
};

export default PlayerTable;
