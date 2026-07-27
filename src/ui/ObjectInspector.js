import * as THREE from 'three';

/**
 * ObjectInspector — Center-screen crosshair raycasting & E-key interaction manager.
 * Strict 1-2-3-4 step sequence manager with testing colors and feedback.
 */
export class ObjectInspector {
  constructor(camera, canvas, interactives, hud, roomBuilder) {
    this.camera       = camera;
    this.canvas       = canvas;
    this.interactives = interactives; // [{ mesh, data }]
    this.hud          = hud;
    this.roomBuilder  = roomBuilder;

    this.raycaster   = new THREE.Raycaster();
    this.mouse       = new THREE.Vector2(0, 0); // screen center crosshair
    this.promptWrap  = document.getElementById('crosshair-wrap');
    this.promptEl    = document.getElementById('interaction-prompt');
    this.promptText  = document.getElementById('prompt-text');
    this.inspPanel   = document.getElementById('inspector-content');
    this.socketList  = document.getElementById('socket-list');
    this.invList     = document.getElementById('inventory-list');
    this.objText     = document.getElementById('objective-text');
    this.loopBanner  = document.getElementById('loop-banner');

    this.hoverMeshes = interactives.map(i => i.mesh);
    this.currentTarget = null;

    // Strict 1-2-3-4 sequence tracker
    this.currentStep = 1;

    this._buildSocketList();
    this._bindEvents();
    this._updateObjectiveState();
  }

  _buildSocketList() {
    if (!this.socketList) return;
    this.socketList.innerHTML = '';

    const steps = [
      { num: 1, name: 'STEP 1: Pick Up Keycard', color: '#ffffff', desc: 'White/Gold Badge on Lab Table' },
      { num: 2, name: 'STEP 2: Restore Power', color: '#eab308', desc: 'Yellow Breaker Box on West Wall' },
      { num: 3, name: 'STEP 3: Swipe Keycard', color: '#06b6d4', desc: 'Cyan Terminal on South Wall' },
      { num: 4, name: 'STEP 4: Open Blast Door', color: '#f97316', desc: 'Orange Frame on North Wall' },
    ];

    steps.forEach((s) => {
      const item = document.createElement('div');
      const isCurrent = s.num === this.currentStep;
      const isDone = s.num < this.currentStep;

      item.className = `socket-item ${isDone ? '' : isCurrent ? '' : 'locked'}`;
      item.id = `step-item-${s.num}`;
      item.innerHTML = `
        <span class="socket-icon" style="color:${s.color}">◈</span>
        <span class="socket-name" style="${isCurrent ? 'color:var(--amber);font-weight:bold;' : ''}">${s.name}</span>
        <span class="socket-state ${isDone ? 'active-s' : isCurrent ? 'locked-s' : 'locked-s'}">
          ${isDone ? 'COMPLETED' : isCurrent ? 'ACTIVE TARGET' : 'WAITING'}
        </span>
      `;
      this.socketList.appendChild(item);
    });
  }

  _bindEvents() {
    window.addEventListener('keydown', (e) => {
      if (e.code === 'KeyE' && this.currentTarget) {
        this._interactWith(this.currentTarget);
      }
    });
  }

  update() {
    this.raycaster.setFromCamera(this.mouse, this.camera);
    const hits = this.raycaster.intersectObjects(this.hoverMeshes, true);

    if (hits.length > 0 && hits[0].distance <= 4.0) {
      const hitObj = hits[0].object;
      const target = this.interactives.find(i =>
        i.mesh === hitObj || i.mesh.uuid === hitObj.uuid || i.mesh.children.includes(hitObj)
      );

      if (target) {
        this.currentTarget = target;
        this.promptWrap?.classList.add('active');
        this.promptEl?.classList.add('visible');

        const step = target.data.step;
        if (this.promptText) {
          if (step > 0 && step !== this.currentStep) {
            this.promptText.textContent = `[LOCKED — COMPLETE STEP ${this.currentStep} FIRST] — ${target.data.name}`;
          } else {
            this.promptText.textContent = `[E] ${target.data.status === 'PICKUP' ? 'TAKE' : 'ACTIVATE'} — ${target.data.name}`;
          }
        }
        return;
      }
    }

    this.currentTarget = null;
    this.promptWrap?.classList.remove('active');
    this.promptEl?.classList.remove('visible');
  }

  _interactWith(target) {
    const data = target.data;
    this._showInspector(data);

    // ── Enforce 1-2-3-4 Sequential Flow ───────────────
    // STEP 1: Keycard Pickup
    if (data.step === 1) {
      if (this.currentStep === 1) {
        this.currentStep = 2;
        this.hud.log('✔ STEP 1 COMPLETE: LEVEL-2 KEYCARD ACQUIRED (WHITE/GOLD)', 'ok');
        target.mesh.visible = false; // Hide keycard mesh
        if (this.roomBuilder.keycardMarker) this.roomBuilder.keycardMarker.visible = false; // Hide 3D marker
        this._addInventoryItem('LEVEL-2 KEYCARD (DR. VANCE)');
        this._updateObjectiveState();
      } else {
        this.hud.log('Keycard already acquired.', 'normal');
      }
      return;
    }

    // STEP 2: Main Breaker Panel (Safety Yellow)
    if (data.step === 2) {
      if (this.currentStep === 1) {
        this.hud.log('⚠ STEP 2 LOCKED: Pick up the Level-2 Keycard (Step 1) on the Lab Table first!', 'warn');
        return;
      }
      if (this.currentStep === 2) {
        this.currentStep = 3;
        data.status = 'ACTIVE';
        this.hud.log('✔ STEP 2 COMPLETE: POWER GRID RESTORED AT YELLOW BREAKER PANEL', 'ok');
        this._updateObjectiveState();
      } else {
        this.hud.log('Main Breaker is already active.', 'normal');
      }
      return;
    }

    // STEP 3: Keycard Reader Station (Electric Cyan)
    if (data.step === 3) {
      if (this.currentStep < 3) {
        this.hud.log(`⚠ STEP 3 LOCKED: Complete Step ${this.currentStep} first!`, 'warn');
        return;
      }
      if (this.currentStep === 3) {
        this.currentStep = 4;
        data.status = 'ACTIVE';
        this.hud.log('✔ STEP 3 COMPLETE: KEYCARD SWIPED AT CYAN TERMINAL — BLAST DOOR UNLOCKED', 'ok');
        this._updateObjectiveState();
      } else {
        this.hud.log('Keycard reader already swiped.', 'normal');
      }
      return;
    }

    // STEP 4: North Blast Door (Safety Orange)
    if (data.step === 4) {
      if (this.currentStep < 4) {
        this.hud.log(`⚠ STEP 4 LOCKED: Complete Step ${this.currentStep} first before opening blast doors!`, 'warn');
        return;
      }
      if (this.currentStep === 4) {
        this.hud.log('✔ STEP 4 COMPLETE: NORTH BLAST DOOR OPENING! LOOP 01 FINISHED!', 'ok');
        this._triggerLoopCompletion();
      }
      return;
    }

    // Optional / Non-sequence objects
    this.hud.log(`[INSPECT] ${data.name}`, 'normal');
  }

  _updateObjectiveState() {
    const objectives = {
      1: '[STEP 1/4] PICK UP LEVEL-2 KEYCARD ON LAB TABLE (WHITE/GOLD OBJECTIVE MARKER)',
      2: '[STEP 2/4] RESTORE POWER AT MAIN BREAKER PANEL (YELLOW BOX ON WEST WALL)',
      3: '[STEP 3/4] SWIPE KEYCARD AT SOUTH READER TERMINAL (CYAN MOUNT ON SOUTH WALL)',
      4: '[STEP 4/4] OPEN NORTH BLAST DOOR (ORANGE FRAME ON NORTH WALL) TO COMPLETE LOOP 01',
    };

    if (this.objText) this.objText.textContent = objectives[this.currentStep] || 'LOOP 01 COMPLETED';

    // Update right-hand socket list badges
    this._buildSocketList();
  }

  _addInventoryItem(name) {
    if (!this.invList) return;
    const emptyEl = document.getElementById('inv-empty');
    if (emptyEl) emptyEl.style.display = 'none';

    const item = document.createElement('div');
    item.className = 'inventory-item';
    item.innerHTML = `<span>📇</span> <span>${name}</span>`;
    this.invList.appendChild(item);
  }

  _triggerLoopCompletion() {
    if (!this.loopBanner) return;
    this.loopBanner.classList.add('visible');
    this.hud.log('🎉 TEMPORAL LOOP 01 FINISHED SUCCESSFULLY!', 'ok');

    setTimeout(() => {
      this.loopBanner.classList.remove('visible');
      const loop2Btn = document.getElementById('btn-loop2');
      if (loop2Btn) loop2Btn.click();
    }, 2800);
  }

  _showInspector(data) {
    if (!this.inspPanel) return;
    this.inspPanel.innerHTML = `
      <div class="inspector-card">
        <div class="insp-name">${data.name}</div>
        <div class="insp-type">${data.type}</div>
        <div class="insp-desc">${data.desc}</div>
        <div class="insp-row">
          <span class="insp-row-label">SEQUENCE STEP</span>
          <span class="insp-row-value" style="color:var(--amber)">${data.step > 0 ? `STEP ${data.step}` : 'OPTIONAL'}</span>
        </div>
        <div class="insp-row">
          <span class="insp-row-label">STATUS</span>
          <span class="insp-row-value">${data.status}</span>
        </div>
      </div>
    `;
  }
}
