import React, { useEffect, useRef, useState } from "react";

const SIZE = 256;

// Renders its children only once it gets close to the screen
function useNearScreen() {
  const ref = useRef(null);
  const [near, setNear] = useState(!("IntersectionObserver" in window));

  useEffect(() => {
    if (near || !ref.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) setNear(true);
      },
      { rootMargin: "400px" },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [near]);

  return [ref, near];
}

// One picture of a pack, with its eyesight lines. Give it key={url} so that
// switching pictures starts clean.
export default function Preview({ url, isVideo, eyesight }) {
  const [ref, near] = useNearScreen();
  const [size, setSize] = useState(null);
  const [failed, setFailed] = useState(false);

  const scale = size ? Math.min(SIZE / size.width, SIZE / size.height) : 1;

  return (
    <div ref={ref} className="preview">
      {!size && !isVideo && !failed ? (
        <div className="spinner-border text-secondary preview-spinner" />
      ) : null}
      {failed ? (
        <span className="text-muted preview-spinner">Couldn't load</span>
      ) : null}

      {near && isVideo ? (
        <video controls preload="metadata" width={SIZE}>
          <source src={url + "#t=0"}></source>
        </video>
      ) : null}

      {near && !isVideo ? (
        <div
          className={"preview-picture" + (size ? " loaded" : "")}
          style={{
            width: size?.width,
            height: size?.height,
            transform: `scale(${scale})`,
          }}
        >
          <img
            src={url}
            alt=""
            onLoad={(e) =>
              setSize({
                width: e.target.naturalWidth,
                height: e.target.naturalHeight,
              })
            }
            onError={() => setFailed(true)}
          />
          {size && eyesight ? (
            <>
              <div
                className="eyesight-v"
                style={{ left: eyesight.x - 1 }}
              ></div>
              <div className="eyesight-h" style={{ top: eyesight.y - 1 }}></div>
            </>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
