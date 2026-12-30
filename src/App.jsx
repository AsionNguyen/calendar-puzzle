import React, { useMemo, useState, useEffect } from "react";

const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const DAY_NAMES = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
const W = 7, H = 7;
const key = (x,y) => `${x},${y}`;
const hash = (s) => { let h=2166136261; for (const c of s) h=Math.imul(h^c.charCodeAt(0),16777619); return h>>>0; };
function rng(seed) { let a=seed>>>0; return () => { a+=0x6D2B79F5; let t=a; t=Math.imul(t^(t>>>15),t|1); t^=t+Math.imul(t^(t>>>7),t|61); return ((t^(t>>>14))>>>0)/4294967296; }; }

// Create a deterministic, connected partition of the 41 cells that must be covered.
// Each piece is connected; their union is exactly the non-date cells.

function makePuzzle(date) {
  const cells = [];

  // First row: January to June
  for (let i = 0; i < 6; i++) {
    cells.push({
      x: i,
      y: 0,
      kind: "month",
      value: MONTHS[i]
    });
  }

  // Second row: July to December
  for (let i = 0; i < 6; i++) {
    cells.push({
      x: i,
      y: 1,
      kind: "month",
      value: MONTHS[i + 6]
    });
  }

  // Rows 3 to 6: days 1 to 28
  for (let day = 1; day <= 28; day++) {
    cells.push({
      x: (day - 1) % 7,
      y: 2 + Math.floor((day - 1) / 7),
      kind: "day",
      value: String(day)
    });
  }

  // Last row: days 29 to 31, aligned right
  for (let day = 29; day <= 31; day++) {
    cells.push({
      x: 4 + (day - 29),
      y: 6,
      kind: "day",
      value: String(day)
    });
  }

  // Identify the current month and day
  const monthCell = cells.find(
    c => c.kind === "month" && MONTHS.indexOf(c.value) === date.getMonth()
  );

  const dayCell = cells.find(
    c => c.kind === "day" && Number(c.value) === date.getDate()
  );

  const holes = new Set([
    key(monthCell.x, monthCell.y),
    key(dayCell.x, dayCell.y)
  ]);

  const active = cells.filter(
    c => !holes.has(key(c.x, c.y))
  );

  // Deterministic daily seed
  const random = rng(hash(date.toISOString().slice(0, 10)));

  const unassigned = new Set(
    active.map(c => key(c.x, c.y))
  );

  const PIECE_SHAPES = [
    // Rectangle: 3 x 2 = 6
    [
      [0, 0], [1, 0], [2, 0],
      [0, 1], [1, 1], [2, 1],
    ],

    // Square: 2 x 2 = 4
    [
      [0, 0], [1, 0],
      [0, 1], [1, 1],
    ],

    // T shape: 4
    [
      [0, 0], [1, 0], [2, 0],
      [1, 1],
    ],

    // U shape: 5
    [
      [0, 0], [2, 0],
      [0, 1], [1, 1], [2, 1],
    ],

    // L shape: 4
    [
      [0, 0],
      [0, 1],
      [0, 2], [1, 2],
    ],

    // Z shape: 4
    [
      [0, 0], [1, 0],
      [1, 1], [2, 1],
    ],

    // Straight line: 1 x 4
    [
      [0, 0], [0, 1], [0, 2], [0, 3],
    ],

    // Rectangle with one corner missing: 3
    [
      [0, 0], [1, 0],
      [0, 1], [1, 1], [2, 1]
    ],

    // Extended L: 5
    [
      [0, 0],
      [0, 1],
      [0, 2], [1, 2], [2, 2],
    ],
  ];
  const pieces = PIECE_SHAPES.map((shape, index) => ({
  id: index,
  cells: shape.map(([x, y]) => ({ x, y })),
  }));

  // for (let p = 0; p < sizes.length; p++) {
  //   const candidates = [...unassigned];

  //   if (!candidates.length) break;

  //   const start = candidates[
  //     Math.floor(random() * candidates.length)
  //   ];

  //   const group = [start];
  //   unassigned.delete(start);

  //   while (group.length < sizes[p]) {
  //     const frontier = [];

  //     for (const k of group) {
  //       const [x, y] = k.split(",").map(Number);

  //       for (const [nx, ny] of [
  //         [x + 1, y],
  //         [x - 1, y],
  //         [x, y + 1],
  //         [x, y - 1]
  //       ]) {
  //         const nk = key(nx, ny);

  //         if (
  //           unassigned.has(nk) &&
  //           !frontier.includes(nk)
  //         ) {
  //           frontier.push(nk);
  //         }
  //       }
  //     }

  //     if (!frontier.length) break;

  //     const next = frontier[
  //       Math.floor(random() * frontier.length)
  //     ];

  //     group.push(next);
  //     unassigned.delete(next);
  //   }

  //   // Continue if the current connected region is too small
  //   while (group.length < sizes[p] && unassigned.size) {
  //     const k = [...unassigned][0];
  //     group.push(k);
  //     unassigned.delete(k);
  //   }

  //   const coords = group.map(k =>
  //     k.split(",").map(Number)
  //   );

  //   const minX = Math.min(...coords.map(c => c[0]));
  //   const minY = Math.min(...coords.map(c => c[1]));

  //   pieces.push({
  //     id: p,
  //     cells: coords.map(([x, y]) => ({
  //       x: x - minX,
  //       y: y - minY
  //     }))
  //   });
  // }

  return { cells, holes, pieces };
}

function normalize(cells) {
  const minX=Math.min(...cells.map(c=>c.x)), minY=Math.min(...cells.map(c=>c.y));
  return cells.map(c=>({x:c.x-minX,y:c.y-minY}));
}
function rotate(cells) { return normalize(cells.map(({x,y})=>({x:-y,y:x}))); }

function flipHorizontal(cells) {
  return normalize(
    cells.map(({ x, y }) => ({
      x: -x,
      y: y
    }))
  );
}

function flipVertical(cells) {
  return normalize(
    cells.map(({ x, y }) => ({
      x: x,
      y: -y
    }))
  );
}
// Save a puzzle solution
const saveSolution = (date, solution) => {
  const saved = JSON.parse(
    localStorage.getItem("calendarSolutions") || "{}"
  );

  saved[date] = solution;

  localStorage.setItem(
    "calendarSolutions",
    JSON.stringify(saved)
  );
};

// Load a saved puzzle solution
const loadSolution = (date) => {
  const saved = JSON.parse(
    localStorage.getItem("calendarSolutions") || "{}"
  );

  return saved[date] || null;
};

// Main React component
export default function App() {
  const [isSaved, setIsSaved] = useState(false);
  const [date,setDate]=useState(()=>new Date());
  const dateKey = date.toISOString().slice(0, 10);
  const puzzle=useMemo(()=>makePuzzle(date),[date]);
  const [placed,setPlaced]=useState({});
  const [selected,setSelected]=useState(null);
  const [rotations,setRotations]=useState({});
  const [message,setMessage]=useState("Select a piece, then choose a starting square on the board.");
  // ADD useEffect HERE
  useEffect(() => {
    setIsSaved(false);
  }, [date, placed, rotations]);

  const occupied=useMemo(()=>{
    const map={};
    for(const [pid,origin] of Object.entries(placed)) {
      const piece=puzzle.pieces[Number(pid)];
      const shape=rotations[pid]||piece.cells;
      shape.forEach(c=>{map[key(origin.x+c.x,origin.y+c.y)]=Number(pid);});
    }
    return map;
  },[placed,rotations,puzzle]);
  const done=Object.keys(placed).length===puzzle.pieces.length;



  function placeAt(x,y) {
    if(selected===null) { setMessage("Choose a piece from the tray first."); return; }
    const piece=puzzle.pieces[selected], shape=rotations[selected]||piece.cells;
    const target=shape.map(c=>key(x+c.x,y+c.y));
    const allowed=new Set(puzzle.cells.map(c=>key(c.x,c.y)).filter(k=>!puzzle.holes.has(k)));
    if(target.some(k=>!allowed.has(k)||occupied[k]!==undefined)) {
      setMessage("That placement overlaps or goes outside the playable calendar. Try another square.");
      return;
    }
    setPlaced(v=>({...v,[selected]:{x,y}}));
    setSelected(null); setMessage("Piece placed. Keep going!");
  }
  function removePiece(pid) {
    setPlaced(v=>{const n={...v};delete n[pid];return n;});
    setSelected(Number(pid)); setMessage("Piece returned to the tray.");
  }
  function rotateSelected() {
    if(selected===null) return;
    const base=rotations[selected]||puzzle.pieces[selected].cells;
    setRotations(v=>({...v,[selected]:rotate(base)}));
  }
  function flipHorizontalSelected() {
  if (selected === null) return;

  const base = rotations[selected] || puzzle.pieces[selected].cells;

  setRotations(v => ({
    ...v,
    [selected]: flipHorizontal(base)
  }));
}

function flipVerticalSelected() {
  if (selected === null) return;

  const base = rotations[selected] || puzzle.pieces[selected].cells;

  setRotations(v => ({
    ...v,
    [selected]: flipVertical(base)
  }));
}
  function reset() { setPlaced({});setSelected(null);setRotations({});setMessage("Board reset. Select a piece to begin."); }
  function changeDay(delta) { const d=new Date(date);d.setDate(d.getDate()+delta);setDate(d);reset(); }
  // SAVE CURRENT SOLUTION
  function saveCurrentSolution() {
    const solution = { placed, rotations };

    localStorage.setItem(
      `calendarSolution_${dateKey}`,
      JSON.stringify(solution)
    );

    setIsSaved(true);
    setMessage("Solution saved!");
  }
  function restoreSolution() {
    const saved = localStorage.getItem(`calendarSolution_${dateKey}`);

    if (!saved) {
      setMessage("No saved solution for this date.");
      return;
    }

    try {
      const solution = JSON.parse(saved);

      setPlaced(solution.placed || {});
      setRotations(solution.rotations || {});

      setSelected(null);
      setMessage("Previous solution restored!");
    } catch (error) {
      setMessage("Could not load the saved solution.");
      console.error("Solution loading error:", error);
    }
  }
  const dateLabel=date.toLocaleDateString(undefined,{weekday:"long",month:"long",day:"numeric",year:"numeric"});

  return <main className="shell">
    <header className="top"><div className="brand"><div className="mark">▦</div><div><b>CALENDAR PUZZLE</b><small>THE DAILY GRID CHALLENGE</small></div></div><div className="topTag">DAILY EDITION</div></header>
    <section className="intro"><p className="eyebrow">A LITTLE LOGIC. A LOT OF SATISFACTION.</p><h1>Make room for <em>today.</em></h1><p className="sub">Fit every shape into the calendar. Leave the current month and day uncovered.</p>
      <div className="dateNav"><button onClick={()=>changeDay(-1)} aria-label="Previous day">←</button><div><b>{dateLabel}</b><span>YOUR DAILY PUZZLE</span></div><button onClick={()=>changeDay(1)} aria-label="Next day">→</button></div>
    </section>
    <section className="game">
      <div className="boardPanel">
        {/* <div className="panelHead"><div><span className="eyebrow">THE BOARD</span><h2>Calendar grid</h2></div><button className="quiet" onClick={reset}>↺ Reset</button></div> */}
        <div className="panelHead">
          <div>
            <span className="eyebrow">THE BOARD</span>
            <h2>Calendar grid</h2>
          </div>

          <div className="boardActions">
            <button
              className={`quiet saveButton ${isSaved ? "saved" : ""}`}
              onClick={saveCurrentSolution}
            >
              {isSaved ? "✓ Saved" : "▣ Save"}
            </button>

            <button className="quiet" onClick={restoreSolution}>
              ↩ Load
            </button>

            <button className="quiet" onClick={reset}>
              ↺ Reset
            </button>
          </div>
        </div>
        <div className="board">
          {Array.from({length:49},(_,i)=>{
            const x = i % 7;const y = Math.floor(i / 7);
            const cell=puzzle.cells.find(c=>c.x===x&&c.y===y);
            // Unused positions remain blank and uncolored
            if (!cell) {
              return <div key={`${x},${y}`} className="empty-cell" />;
            }
            const k = key(x,y);
            const hole=puzzle.holes.has(k),pid=occupied[k];
            const pieceColor=pid!==undefined?`pieceColor${pid%9}`:"";
            return <button key={k} className={`square ${!cell?"blocked":""} ${hole?"target":""} ${pid!==undefined?"filled "+pieceColor:""}`}
              onClick={()=>pid!==undefined?removePiece(pid):placeAt(x,y)} disabled={!cell}
              title={hole?"Today's date":cell?`${cell.kind}: ${cell.value}`:"Not used"}>
              {cell && <><span className="cellText">{cell.value}</span>{cell.kind==="month"&&<span className="cellType"></span>}</>}
              {hole&&<span className="targetDot">✦</span>}
            </button>;
          })}
        </div>
        <div className="legend"><span><i className="legendTarget"/>Today's date (leave empty)</span><span><i className="legendPiece"/>Placed shape</span></div>
        <div className={`status ${done?"success":""}`}>{done?"✓ Puzzle complete! You covered every other calendar square.":message}</div>
      </div>
      <aside className="trayPanel">
        <div className="panelHead"><div><span className="eyebrow">SHAPE BANK</span><h2>Your pieces <small>{Object.keys(placed).length}/{puzzle.pieces.length}</small></h2></div></div>
        <p className="trayHint">Choose a shape, rotate it if needed, then click a starting square.</p>
        <div className="pieces">
          {puzzle.pieces.map(piece=>{
            const isPlaced=placed[piece.id]!==undefined;
            const shape=rotations[piece.id]||piece.cells;
            const cols=Math.max(...shape.map(c=>c.x))+1,rows=Math.max(...shape.map(c=>c.y))+1;
            return <button key={piece.id} className={`piece ${selected===piece.id?"chosen":""} ${isPlaced?"used":""}`}
              onClick={()=>{if(isPlaced){removePiece(piece.id);return;}setSelected(piece.id);setMessage(`Piece ${piece.id+1} selected. Click a valid starting square.`);}}>
              <span className="pieceNumber">{String(piece.id+1).padStart(2,"0")}</span>
              <span className="miniShape" style={{gridTemplateColumns:`repeat(${cols},13px)`,gridTemplateRows:`repeat(${rows},13px)`}}>
                {Array.from({length:cols*rows},(_,i)=>{
                  const x=i%cols,y=Math.floor(i/cols);
                  return <i key={i} className={shape.some(c=>c.x===x&&c.y===y)?"on":""}/>;
                })}
              </span>
              <span className="pieceLabel">{isPlaced?"PLACED":selected===piece.id?"SELECTED":""}</span>
            </button>;
          })}
        </div>
        
<div className="transformControls">
  <button
    onClick={rotateSelected}
    disabled={selected === null}
  >
    ↻ Rotate
  </button>

  <button
    onClick={flipHorizontalSelected}
    disabled={selected === null}
  >
    ⇆ Flip Horizontal
  </button>

  <button
    onClick={flipVerticalSelected}
    disabled={selected === null}
  >
    ⇅ Flip Vertical
  </button>
</div>

        <div className="how"><b>HOW TO PLAY</b><ol><li>Select a piece from the bank.</li><li>Rotate it if the shape needs a different orientation.</li><li>Click a board square to place its top-left corner.</li><li>Click a placed piece to return it to the bank.</li><li>Cover every playable square except today's month and day.</li></ol></div>
      </aside>
    </section>
    <footer><span>DAILY CALENDAR PUZZLE</span><span>Made for curious minds · {date.getFullYear()}</span></footer>
  </main>;
}
