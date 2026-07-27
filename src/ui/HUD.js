/**
 * HUD — manages the live diagnostic feed, alert ticker, status dots,
 * FPS counter, and clock display.
 */
export class HUD {
  constructor() {
    this.feed         = document.getElementById('diagnostic-feed');
    this.alertText    = document.getElementById('hud-alert-text');
    this.fpsDisplay   = document.getElementById('fps-display');
    this.clock        = document.getElementById('clock-display');
    this.powerDot     = document.getElementById('power-dot');
    this.powerLabel   = document.getElementById('power-label');
    this.riftDot      = document.getElementById('rift-dot');
    this.riftLabel    = document.getElementById('rift-label');
    this.loopNum      = document.getElementById('loop-number');
    this.ringFill     = document.getElementById('ring-fill');

    this.frameCount   = 0;
    this.fpsTimer     = 0;
    this.currentFPS   = 60;

    this._startClock();
    this._startFPSCounter();
  }

  _startClock() {
    const tick = () => {
      const now = new Date();
      const hh  = String(now.getHours()).padStart(2, '0');
      const mm  = String(now.getMinutes()).padStart(2, '0');
      const ss  = String(now.getSeconds()).padStart(2, '0');
      if (this.clock) this.clock.textContent = `${hh}:${mm}:${ss}`;
    };
    tick();
    setInterval(tick, 1000);
  }

  _startFPSCounter() {
    this._lastFrame = performance.now();
    this._frames    = 0;
  }

  tickFPS() {
    const now  = performance.now();
    this._frames++;
    const elapsed = (now - this._lastFrame) / 1000;
    if (elapsed >= 0.5) {
      this.currentFPS = Math.round(this._frames / elapsed);
      this._frames    = 0;
      this._lastFrame = now;
      if (this.fpsDisplay) {
        this.fpsDisplay.textContent = `${this.currentFPS} FPS`;
        this.fpsDisplay.style.color =
          this.currentFPS >= 55 ? 'var(--green)' :
          this.currentFPS >= 30 ? 'var(--orange)' : 'var(--red)';
      }
    }
  }

  log(msg, level = 'normal') {
    if (!this.feed) return;
    const el = document.createElement('div');
    el.className = `diag-entry ${level === 'warn' ? 'warn' : level === 'danger' ? 'danger' : level === 'ok' ? 'ok' : ''}`;
    const ts = new Date().toLocaleTimeString('en-US', { hour12: false });
    el.textContent = `[${ts}] ${msg}`;
    this.feed.insertBefore(el, this.feed.firstChild);
    if (this.feed.children.length > 20) this.feed.removeChild(this.feed.lastChild);
  }

  setAlert(msg) {
    if (this.alertText) this.alertText.textContent = msg;
  }

  applyLoopState(loopState) {
    // Loop number
    if (this.loopNum) this.loopNum.textContent = String(loopState).padStart(2, '0');

    // Ring fill: 94.2 total, each loop = 25%
    const dashOffset = 94.2 - (loopState / 4) * 94.2;
    if (this.ringFill) this.ringFill.style.strokeDashoffset = dashOffset;

    // Power / rift dots
    const configs = {
      1: { powerCls: '',        powerTxt: 'POWER: OFFLINE',   riftCls: '',        riftTxt: 'RIFT: STABLE'   },
      2: { powerCls: 'warning', powerTxt: 'POWER: PARTIAL',   riftCls: 'danger blink', riftTxt: 'RIFT: CRITICAL' },
      3: { powerCls: 'danger',  powerTxt: 'POWER: CRITICAL',  riftCls: 'danger blink', riftTxt: 'RIFT: GLITCH'  },
      4: { powerCls: 'online',  powerTxt: 'POWER: ONLINE',    riftCls: 'online',   riftTxt: 'RIFT: STABLE'   },
    };
    const cfg = configs[loopState];
    if (this.powerDot) { this.powerDot.className = `status-dot ${cfg.powerCls}`; }
    if (this.powerLabel) this.powerLabel.textContent = cfg.powerTxt;
    if (this.riftDot) { this.riftDot.className = `status-dot ${cfg.riftCls}`; }
    if (this.riftLabel) this.riftLabel.textContent = cfg.riftTxt;

    // Diagnostic messages
    const msgs = {
      1: [
        ['TEMPORAL REACTOR — STANDBY MODE', 'warn'],
        ['POWER GRID OFFLINE — EMERGENCY ONLY', 'warn'],
        ['BLAST DOOR NORTH — MAGNETIC LOCK ACTIVE', 'normal'],
        ['CO-OP TEAM CONNECTED: 4 PLAYERS', 'ok'],
        ['BEGIN FACILITY SWEEP — LOOP 01', 'normal'],
      ],
      2: [
        ['⚠ RIFT DESTABILIZATION DETECTED', 'danger'],
        ['CHRONAL ENERGY OUTPUT: 340% NOMINAL', 'danger'],
        ['EMERGENCY ALARM — ALL SECTORS', 'danger'],
        ['BLAST DOOR NORTH — POWER RESTORE NEEDED', 'warn'],
        ['KEYCARD SYSTEM — PARTIAL FUNCTION', 'warn'],
      ],
      3: [
        ['⚠⚠ CHRONAL CASCADE IMMINENT', 'danger'],
        ['SPACETIME COHERENCE: 12%', 'danger'],
        ['REACTOR SHUTDOWN REQUIRED — NOW', 'danger'],
        ['REALITY ANCHOR FAILURE — SECTOR C', 'danger'],
        ['GLITCH ANOMALY SPREADING TO LEVEL B2', 'warn'],
      ],
      4: [
        ['✔ REACTOR CORE STABILIZED', 'ok'],
        ['BLAST DOOR NORTH — UNLOCKED', 'ok'],
        ['FULL POWER RESTORED — ALL SECTORS', 'ok'],
        ['CHRONAL COHERENCE: 98%', 'ok'],
        ['ESCAPE ROUTE AVAILABLE — TRAIN PLATFORM', 'ok'],
      ],
    };

    msgs[loopState].forEach(([msg, lvl], i) => {
      setTimeout(() => this.log(msg, lvl), i * 220);
    });

    const alerts = {
      1: '◆ LOOP 01 INITIATED — POWER OFFLINE — SURVIVE AND EXPLORE — FIND THE KEYCARD — RESTORE POWER ◆',
      2: '⚠ LOOP 02 — RIFT ACTIVE — ALARMS TRIGGERED — FIND BREAKER ROOM — STOP THE CASCADE ◆ CHRONAL ENERGY CRITICAL ◆',
      3: '⚠⚠ LOOP 03 — CHRONAL GLITCH STATE — REACTOR SHUTDOWN REQUIRED — REALITY FAILING — ACT FAST ◆',
      4: '✔ LOOP 04 — STABILIZED — BLAST DOORS OPEN — PROCEED TO ESCAPE ROUTE — TRAIN PLATFORM ACTIVE ◆',
    };
    this.setAlert(alerts[loopState]);
  }
}
