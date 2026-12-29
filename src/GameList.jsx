import "./App.css";
import React, { useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import { ListGroup } from "react-bootstrap";
import { FaEye } from "react-icons/fa";
import { GiFloatingPlatforms } from "react-icons/gi";
import { Link } from "react-router-dom";
import { matches } from "./search";

const RAW =
  "https://raw.githubusercontent.com/joaorb64/StreamHelperAssets/main/games";

// Each game, followed by its other versions (mods such as Smash Remix, and
// other editions), which share its asset packs
function listEntries(games) {
  return Object.entries(games).flatMap(([id, game]) => [
    {
      key: id,
      id,
      name: game.name,
      logo: "logo_small.png",
      assets: game.assets,
      query: "",
    },
    ...(game.alternate_versions || []).map((version) => ({
      key: `${id}/${version.name}`,
      id,
      name: version.name,
      versionOf: game.name,
      logo: version.logo_path || "logo_small.png",
      assets: game.assets,
      // Its pack pages open with modded content shown
      query: "?modded=1",
    })),
  ]);
}

export default function GameList({ games }) {
  const [search, setSearch] = useState("");
  document.title = `StreamHelperAssets`;

  const entries = listEntries(games).filter((entry) =>
    matches(search, entry.name, entry.id, entry.versionOf),
  );

  return (
    <div>
      <h1>Supported games</h1>
      <input
        type="search"
        className="form-control search"
        placeholder="Search games"
        aria-label="Search games"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      {entries.length === 0 ? <p className="text-muted">No games found</p> : null}
      <ListGroup>
        {entries.map((entry) => (
          <ListGroup.Item
            key={entry.key}
            className="game-item"
            style={{ display: "flex", gap: 32 }}
          >
            <img
              className="game-logo"
              src={`${RAW}/${entry.id}/base_files/${entry.logo}`}
              alt=""
              loading="lazy"
              decoding="async"
            />
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-start",
              }}
            >
              <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
                <h4>{entry.name}</h4>
                <h6>{entry.id}</h6>
              </div>
              {entry.versionOf ? (
                <div className="text-muted mb-2">
                  Version of {entry.versionOf}
                </div>
              ) : null}
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                {Object.entries(entry.assets).map(([name, info]) => (
                  <Link
                    key={name}
                    to={`/game/${entry.id}/${name}${entry.query}`}
                  >
                    <h5>
                      <span className="badge bg-primary">
                        {name}
                        {info.has_eyesight_data ? (
                          <>
                            {" "}
                            <FaEye />
                          </>
                        ) : null}
                        {name.startsWith("stage_") ? (
                          <>
                            {" "}
                            <GiFloatingPlatforms />
                          </>
                        ) : null}
                      </span>
                    </h5>
                  </Link>
                ))}
              </div>
            </div>
          </ListGroup.Item>
        ))}
      </ListGroup>
    </div>
  );
}
