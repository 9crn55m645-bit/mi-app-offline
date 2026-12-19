import { useRef, useState } from "react"
import PoolTable from "./PoolTable.jsx"

export default function App() {
  const tableRef = useRef(null)
  const [power, setPower] = useState(58)
  const [shots, setShots] = useState(0)
  const [pocketed, setPocketed] = useState(0)
  const [resetId, setResetId] = useState(0)
  const [message, setMessage] = useState("Aim at a ball and line up your first shot.")

  function recordShot() {
    setShots((current) => current + 1)
    setMessage("Shot in motion…")
  }

  function takeShot() {
    tableRef.current?.shoot()
  }

  function handleRest(totalPocketed) {
    setPocketed(totalPocketed)
    setMessage(totalPocketed > pocketed ? "Nice! A ball dropped into a pocket." : "Balls at rest. Adjust the angle and shoot again.")
  }

  function newRack() {
    setShots(0)
    setPocketed(0)
    setMessage("New game. The table is ready.")
    setResetId((current) => current + 1)
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="wordmark" href="#mesa" aria-label="GameLocal, go to the table">
          <span className="wordmark-mark" aria-hidden="true">8</span>
          <span>GAME<span className="wordmark-light">LOCAL</span></span>
        </a>
        <div className="connection-state"><span className="state-dot" />PRACTICE MODE <span className="state-divider">/</span> LOCAL</div>
      </header>

      <section className="game-layout" id="mesa" aria-labelledby="game-title">
        <div className="game-heading">
          <div>
            <p className="eyebrow">OPEN TABLE · ENDLESS MATCH</p>
            <h1 id="game-title">Your table. Your shot.</h1>
            <p className="subtitle">Aim with the pointer and control the power before you strike.</p>
          </div>
          <button type="button" className="reset-button" onClick={newRack}>
            <span aria-hidden="true">↻</span> New game
          </button>
        </div>

        <div className="game-board">
          <PoolTable
            key={resetId}
            ref={tableRef}
            power={power}
            resetId={resetId}
            onShot={recordShot}
            onRest={handleRest}
          />
        </div>

        <div className="play-controls">
          <div className="shot-info" aria-live="polite" aria-atomic="true">
            <span className="cue-indicator" aria-hidden="true" />
            <div>
              <span className="control-label">TABLE STATUS</span>
              <p>{message}</p>
            </div>
          </div>
          <div className="power-control">
            <label htmlFor="shot-power">Power <strong>{power}%</strong></label>
            <input id="shot-power" type="range" min="10" max="100" value={power} onChange={(event) => setPower(Number(event.target.value))} />
            <div className="range-labels"><span>Soft</span><span>Hard</span></div>
          </div>
          <button type="button" className="shoot-button" onClick={takeShot}>
            Shoot <span aria-hidden="true">→</span>
          </button>
        </div>

        <div className="score-strip" aria-label="Match statistics">
          <div><span className="score-label">SHOTS</span><strong>{shots}</strong></div>
          <div><span className="score-label">POTTED</span><strong>{pocketed}<span className="score-total"> / 15</span></strong></div>
          <p>Local match · Your progress is kept while this page stays open.</p>
        </div>
      </section>

      <footer className="footer-note">
        <span>GameLocal · Practice table</span>
        <span>No account or external server connection</span>
      </footer>
    </main>
  )
}
