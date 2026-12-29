import "./App.css";
import React, { useEffect, useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import { ListGroup } from "react-bootstrap";
import { FaEye, FaDownload } from "react-icons/fa";
import { GiFloatingPlatforms } from "react-icons/gi";
import { Link, useParams, useSearchParams } from "react-router-dom";
import Preview from "./Preview";
import { matches } from "./search";

export default function AssetPack(props) {
  const { game, pack } = useParams();
  const [baseFiles, setBaseFiles] = useState(null);
  const [asset, setAsset] = useState(null);
  const [characterData, setCharacterData] = useState({});
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [searchParams, setSearchParams] = useSearchParams();
  const [skinSelection, setSkinSelection] = useState({});

  // The modded content choice lives in the address, so it carries over to the
  // game's other packs. Links to a modded version of the game set it too.
  // null until chosen: then the game's own default applies
  const modded = searchParams.get("modded");
  const showModded = modded === null ? null : modded === "1";
  const setShowModded = (show) =>
    setSearchParams({ modded: show ? "1" : "0" }, { replace: true });
  const query = modded === null ? "" : `?modded=${modded}`;

  useEffect(() => {
    // Don't pair the previous pack's config with the new pack's files
    setAsset(null);
    setBaseFiles(null);
    setError(null);
    setSearch("");
    GetBaseFiles();
    GetAsset();
  }, [game, pack]);

  const GetAsset = () => {
    let assetName = pack;
    if (assetName == "base_files") {
      assetName = "base_files/icon";
    }
    return fetch(
      `https://raw.githubusercontent.com/joaorb64/StreamHelperAssets/main/games/${game}/${assetName}/config.json`,
    )
      .then((response) => response.json())
      .then((responseJson) => {
        setAsset(responseJson);
      })
      .catch((error) => {
        console.error(error);
      });
  };

  const GetBaseFiles = () => {
    return fetch(
      `https://raw.githubusercontent.com/joaorb64/StreamHelperAssets/main/games/${game}/base_files/config.json`,
    )
      .then((response) => response.json())
      .then((responseJson) => {
        setBaseFiles(responseJson);
      })
      .catch((error) => {
        console.error(error);
      });
  };

  // Games can have several kinds of stage pictures: stage_icon, stage_front...
  const isStagePack = (name) => name.startsWith("stage_");
  const stagePacks = Object.entries(props.games?.[game]?.assets || {}).filter(
    ([name]) => isStagePack(name),
  );

  const hasModded = Object.values(characterData).some((entry) => entry.modded);
  const moddedShown = showModded ?? Boolean(baseFiles?.mods_active_default);
  const alternateVersions = baseFiles?.alternate_versions || [];
  const foundEntries = Object.entries(characterData).filter(([codename, entry]) =>
    matches(search, entry.name, codename),
  );
  const visibleEntries = foundEntries.filter(
    ([, entry]) => moddedShown || !entry.modded,
  );
  const hiddenMatches = search
    ? foundEntries.length - visibleEntries.length
    : 0;

  const getAssetKey = (assetFile) => {
    let key = "character_to_codename";
    if (assetFile && assetFile.type) {
      if (assetFile.type.includes("stage_icon")) {
        key = "stage_to_codename";
      }
    }
    return key;
  };

  useEffect(() => {
    setCharacterData({});
    setSkinSelection({});
    if (asset && baseFiles) {
      let key = getAssetKey(asset);

      let assetName = pack;

      if (assetName == "base_files") {
        assetName = "base_files/icon";
      }

      if (assetName == "variant_icon") {
        key = "variant_to_codename";
      }

      document.title = `StreamHelperAssets - ${game}.${pack}`;

      // Set when the visitor has moved on to another pack
      let stale = false;

      fetch(
        `https://api.github.com/repos/joaorb64/StreamHelperAssets/contents/games/${game}/${assetName}`,
      )
        .then((response) => response.json())
        .then((files) => {
          if (stale) return;
          if (!Array.isArray(files)) {
            // Most likely GitHub's hourly limit for anonymous visitors
            setError(files.message || "Could not list this pack");
            return;
          }

          let prefix = asset.prefix ? asset.prefix : "";
          let postfix = asset.postfix ? asset.postfix : "";

          let allData = {};

          Object.entries(baseFiles[key]).forEach(([name, charData]) => {
            const codename = charData.codename;
            const start = `${prefix}${codename}${postfix}`;
            const images = {};

            files
              .filter((entry) =>
                entry.name.startsWith(
                  key == "stage_to_codename" ? `${start}.` : start,
                ),
              )
              .forEach((file) => {
                let skin = parseInt(file.name.replace(start, ""));
                if (isNaN(skin)) skin = 0;

                const eyesights = asset.eyesights?.[codename];
                images[skin] = {
                  name: file.name,
                  url: file.download_url,
                  eyesight: eyesights?.[skin] || eyesights?.[0],
                };
              });

            allData[codename] = { ...charData, name, images };
          });

          setCharacterData(allData);
        })
        .catch((error) => {
          console.error(error);
          if (!stale) setError("Could not list this pack");
        });

      return () => {
        stale = true;
      };
    }
  }, [asset, baseFiles]);

  return (
    <div>
      <h3>
        /{game}/{pack}
      </h3>

      {props.games && game in props.games ? (
        <ListGroup style={{ marginTop: 16, marginBottom: 16 }}>
          {Object.entries(props.games)
            .filter((g) => g[0] == game)
            .map(([id, game], i) => (
              <>
                <ListGroup.Item style={{ display: "flex", gap: 32 }}>
                  <div
                    style={{
                      width: 100,
                      height: 64,
                      backgroundSize: "contain",
                      backgroundRepeat: "no-repeat",
                      backgroundPosition: "center",
                      backgroundImage: `url(https://github.com/joaorb64/StreamHelperAssets/raw/main/games/${id}/base_files/logo.png)`,
                    }}
                  ></div>
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "flex-start",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "baseline",
                        gap: 8,
                      }}
                    >
                      <h4>{game.name}</h4>
                      <h6>{id}</h6>
                    </div>
                    <div
                      style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}
                    >
                      {Object.entries(game.assets).map((asset, j) => (
                        <Link to={`/game/${id}/${asset[0]}${query}`}>
                          <h5>
                            <span class="badge bg-primary">
                              {asset[0]}
                              {asset[1].has_eyesight_data ? (
                                <>
                                  {" "}
                                  <FaEye />
                                </>
                              ) : null}
                              {asset[0].startsWith("stage_") ? (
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
                <ListGroup.Item style={{ whiteSpace: "pre-wrap" }}>
                  <h4>Description</h4>
                  <p>{game.assets[pack].description}</p>
                </ListGroup.Item>
                <ListGroup.Item style={{ whiteSpace: "pre-wrap" }}>
                  <h4>Credits</h4>
                  <p>{game.assets[pack].credits}</p>
                </ListGroup.Item>
                <ListGroup.Item style={{ whiteSpace: "pre-wrap" }}>
                  <h4>Full pack download</h4>
                  <h5
                    style={{
                      display: "flex",
                      gap: 8,
                      justifyContent: "center",
                      alignItems: "center",
                    }}
                  >
                    {Object.keys(game.assets[pack].files).map((file, index) => (
                      <a
                        href={`https://github.com/joaorb64/StreamHelperAssets/releases/latest/download/${file}`}
                        download
                        target="_blank"
                      >
                        <span class="badge bg-primary">
                          <FaDownload /> Part {index + 1}
                        </span>
                      </a>
                    ))}
                  </h5>
                </ListGroup.Item>
              </>
            ))}
        </ListGroup>
      ) : null}

      {isStagePack(pack) && stagePacks.length > 1 ? (
        <div className="btn-group mb-3" style={{ flexWrap: "wrap" }}>
          {stagePacks.map(([name, info]) => (
            <Link
              key={name}
              to={`/game/${game}/${name}${query}`}
              className={
                "btn btn-outline-primary" + (name === pack ? " active" : "")
              }
            >
              {info.name || name}
            </Link>
          ))}
        </div>
      ) : null}

      {alternateVersions.length > 0 || hasModded ? (
        <div className="d-flex justify-content-center align-items-center flex-wrap gap-3 mb-3">
          {alternateVersions.map((version) => (
            <span key={version.name} className="d-flex align-items-center gap-2">
              {version.logo_path ? (
                <img
                  src={`https://raw.githubusercontent.com/joaorb64/StreamHelperAssets/main/games/${game}/base_files/${version.logo_path}`}
                  alt=""
                  height={32}
                />
              ) : null}
              Also covers {version.name}
            </span>
          ))}
          {hasModded ? (
            <div className="form-check form-switch">
              <input
                className="form-check-input"
                type="checkbox"
                id="modded-content"
                checked={moddedShown}
                onChange={(e) => setShowModded(e.target.checked)}
              />
              <label className="form-check-label" htmlFor="modded-content">
                Modded content
              </label>
            </div>
          ) : null}
        </div>
      ) : null}

      <input
        type="search"
        className="form-control search"
        placeholder={
          getAssetKey(asset) === "stage_to_codename"
            ? "Search stages"
            : "Search characters"
        }
        aria-label="Search this pack"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      {hiddenMatches > 0 ? (
        <p className="text-muted">
          {hiddenMatches} more in modded content.{" "}
          <button
            type="button"
            className="btn btn-link p-0 align-baseline"
            onClick={() => setShowModded(true)}
          >
            Show
          </button>
        </p>
      ) : null}
      {error ? <div className="alert alert-warning">{error}</div> : null}
      {!error && Object.keys(characterData).length === 0 ? (
        <div className="spinner-border text-secondary" />
      ) : null}

      {asset && baseFiles && characterData ? (
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
          }}
        >
          {visibleEntries.map(([codename, charData]) => {
            const skin = skinSelection[codename] ?? Object.keys(charData.images)[0];
            const image = charData.images[skin];

            return (
              <div
                key={codename}
                className="card col-12 col-md-6 col-lg-4 col-xl-3"
              >
                <div className="card-body">
                  <h5 className="card-title">
                    {charData.name}
                    {charData.modded ? (
                      <span className="badge bg-secondary ms-2">Modded</span>
                    ) : null}
                  </h5>
                  <h6 className="card-subtitle text-muted">{codename}</h6>
                  {image ? (
                    <div>
                      <div className="card mb-2 mt-2">
                        <Preview
                          key={image.url}
                          url={image.url}
                          isVideo={image.name.endsWith("webm")}
                          eyesight={image.eyesight}
                        />
                      </div>
                      <div
                        className="btn-group btn-group-toggle"
                        style={{
                          flexWrap: "wrap",
                          justifyContent: "center",
                        }}
                      >
                        {Object.keys(charData.images).map((number) => (
                          <button
                            key={number}
                            type="button"
                            className={
                              "btn btn-primary" +
                              (skin == number ? " active" : "")
                            }
                            style={{ flexGrow: 0 }}
                            onClick={() =>
                              setSkinSelection({
                                ...skinSelection,
                                [codename]: number,
                              })
                            }
                          >
                            {number}
                          </button>
                        ))}
                      </div>
                      <div className="card-text mt-2">
                        {asset.metadata?.map((meta) =>
                          meta.values[codename] ? (
                            <div key={meta.title} className="text-muted">
                              {meta.title}: {meta.values[codename].value}
                            </div>
                          ) : null,
                        )}
                        <a href={image.url} download target="_blank">
                          <span className="badge bg-primary">
                            <FaDownload /> Download
                          </span>
                        </a>
                      </div>
                    </div>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
