import * as THREE from 'three';
import { TextureGenerator } from './TextureGenerator.js';

/**
 * RoomBuilder — Chamber 04: Temporal Disruption Laboratory.
 * High-fidelity realistic research facility with:
 *   - Reactor Toxic Core (Biohazard green liquid core & internal fuel rods)
 *   - Real Smudged Glass (Observation windows & reactor glass containment)
 *   - Biohazard Warning Decals (☣)
 *   - Ceiling Light Fixtures with metal grates
 *   - Floor Drainage Grates & Condensation Puddles
 *   - Scratched Metal Materials
 */
export class RoomBuilder {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    this.group.name = 'Chamber04';
    this.interactives = [];
    this._buildTextures();
    this._buildMaterials();
    this._build();
    scene.add(this.group);
  }

  // ── Procedural Canvas Textures ───────────────────────
  _buildTextures() {
    this.texConcrete = TextureGenerator.createConcreteTexture();
    this.bumpConcrete= TextureGenerator.createConcreteBumpMap();
    this.texFloor    = TextureGenerator.createFloorTexture();
    this.texCaution  = TextureGenerator.createCautionTexture();
    this.texCRT      = TextureGenerator.createCRTTexture();
    this.texBreaker  = TextureGenerator.createBreakerDecalTexture();
    this.texGlass    = TextureGenerator.createGlassTexture();
    this.texBiohazard= TextureGenerator.createBiohazardDecalTexture();
    this.texScratch  = TextureGenerator.createScratchedMetalTexture();
    this.texDeskCtrl = TextureGenerator.createDeskControlsTexture();
  }

  // ── Materials ────────────────────────────────────────
  _buildMaterials() {
    const M = (color, roughness = 0.65, metalness = 0.15, emissive = 0x000000, emissiveIntensity = 0) =>
      new THREE.MeshStandardMaterial({ color, roughness, metalness, emissive, emissiveIntensity });

    this.mat = {
      // Concrete Wall with Bump & Texture
      concrete: new THREE.MeshStandardMaterial({
        map: this.texConcrete,
        bumpMap: this.bumpConcrete,
        bumpScale: 0.08,
        roughness: 0.85,
        metalness: 0.05,
      }),

      // Industrial Floor Tiles
      floor: new THREE.MeshStandardMaterial({
        map: this.texFloor,
        roughness: 0.6,
        metalness: 0.2,
      }),

      // Caution Stripe Tape
      caution: new THREE.MeshStandardMaterial({
        map: this.texCaution,
        roughness: 0.5,
        metalness: 0.1,
      }),

      // CRT Screen Material
      crtScreen: new THREE.MeshStandardMaterial({
        map: this.texCRT,
        emissive: 0x22c55e,
        emissiveIntensity: 0.6,
        roughness: 0.2,
      }),

      // Breaker Box Decal
      breakerDecal: new THREE.MeshStandardMaterial({
        map: this.texBreaker,
        roughness: 0.4,
        metalness: 0.2,
      }),

      // REAL SMUDGED GLASS MATERIAL
      smudgedGlass: new THREE.MeshStandardMaterial({
        map: this.texGlass,
        color: 0xc8e6c9,
        roughness: 0.15,
        metalness: 0.1,
        transparent: true,
        opacity: 0.38,
        side: THREE.DoubleSide,
      }),

      // BIOHAZARD WARNING DECAL MATERIAL
      biohazardDecal: new THREE.MeshStandardMaterial({
        map: this.texBiohazard,
        roughness: 0.4,
        metalness: 0.1,
      }),

      // TOXIC REACTOR LIQUID CORE MATERIAL
      toxicLiquid: new THREE.MeshStandardMaterial({
        color: 0x10b981,
        emissive: 0x059669,
        emissiveIntensity: 2.2,
        roughness: 0.1,
        metalness: 0.0,
        transparent: true,
        opacity: 0.85,
      }),

      // REACTOR FUEL ROD MATERIAL
      fuelRod: new THREE.MeshStandardMaterial({
        color: 0x34d399,
        emissive: 0x10b981,
        emissiveIntensity: 3.0,
        roughness: 0.2,
        metalness: 0.8,
      }),

      // PUDDLE CONDENSATION SURFACE
      puddle: new THREE.MeshStandardMaterial({
        color: 0x1e293b,
        roughness: 0.02,
        metalness: 0.8,
        transparent: true,
        opacity: 0.7,
      }),

      // GENERAL MATERIALS
      concreteDark:M(0x383e47, 0.85, 0.05),
      steel:       M(0x788494, 0.35, 0.65),
      steelDark:   M(0x3a424e, 0.45, 0.70),
      ceiling:     M(0x282d35, 0.85, 0.05),
      pipeYellow:  M(0xd97706, 0.4, 0.6),
      pipeSilver:  M(0x94a3b8, 0.3, 0.7),

      // 🎨 Interactive Sequence Testing Colors
      step1Keycard: M(0xffffff, 0.20, 0.30, 0xffaa00, 1.8),
      step2Breaker: M(0xeab308, 0.30, 0.40, 0xeab308, 1.5),
      step3Reader:  M(0x06b6d4, 0.30, 0.40, 0x06b6d4, 1.8),
      step4Blast:   M(0xf97316, 0.40, 0.50, 0xf97316, 1.4),

      dataBlue:     M(0x3b82f6, 0.20, 0.10, 0x3b82f6, 2.0),
      emergPink:    M(0xec4899, 0.20, 0.10, 0xec4899, 2.2),
      valveCobalt:  M(0x2563eb, 0.30, 0.50, 0x2563eb, 1.5),
      plateAmber:   M(0xf59e0b, 0.30, 0.30, 0xf59e0b, 1.5),
      ventSteel:    M(0x94a3b8, 0.40, 0.60, 0x94a3b8, 1.2),
      redLed:       M(0xef4444, 0.20, 0.10, 0xef4444, 2.0),
      greenLed:     M(0x10b981, 0.20, 0.10, 0x10b981, 2.0),
    };
  }

  // ── Helpers ──────────────────────────────────────────
  _box(w, h, d, mat, name = '') {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.castShadow = true;
    m.receiveShadow = true;
    if (name) m.name = name;
    return m;
  }
  _cyl(rt, rb, h, segs, mat, name = '') {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, segs), mat);
    m.castShadow = true;
    m.receiveShadow = true;
    if (name) m.name = name;
    return m;
  }
  _add(mesh, x, y, z, rx = 0, ry = 0, rz = 0) {
    mesh.position.set(x, y, z);
    mesh.rotation.set(rx, ry, rz);
    this.group.add(mesh);
    return mesh;
  }
  _markInteractive(mesh, data) {
    this.interactives.push({ mesh, data });
    return mesh;
  }

  // ── Main build ───────────────────────────────────────
  _build() {
    this._buildRoom();
    this._buildObservationDeck();
    this._buildBlastDoors();
    this._buildReactorCore();
    this._buildControlConsoles();
    this._buildBreakers();
    this._buildKeycardReader();
    this._buildCatwalk();
    this._buildStoragePillars();
    this._buildVentShafts();
    this._buildPressurePlates();
    this._buildLabTables();
    this._buildEnvironmentProps();
  }

  _buildRoom() {
    const W = 24, H = 8, D = 18;
    const floor = this._box(W, 0.3, D, this.mat.floor, 'Floor');
    this._add(floor, 0, -0.15, 0);

    const ceil = this._box(W, 0.3, D, this.mat.ceiling, 'Ceiling');
    this._add(ceil, 0, H, 0);

    const wallN = this._box(W, H, 0.4, this.mat.concrete, 'Wall_North');
    this._add(wallN, 0, H / 2, -D / 2 - 0.2);

    const wallS = this._box(W, H, 0.4, this.mat.concrete, 'Wall_South');
    this._add(wallS, 0, H / 2, D / 2 + 0.2);

    this._buildEastWall(W, H, D);

    const wallW = this._box(0.4, H, D, this.mat.concrete, 'Wall_West');
    this._add(wallW, -W / 2 - 0.2, H / 2, 0);

    const colPos = [[-8, 0, -6], [8, 0, -6], [-8, 0, 6], [8, 0, 6]];
    colPos.forEach(([x, , z], i) => {
      const col = this._cyl(0.5, 0.6, H, 16, this.mat.concreteDark, `Column_${i}`);
      this._add(col, x, H / 2, z);
      const cap = this._cyl(0.65, 0.65, 0.25, 16, this.mat.steel);
      this._add(cap, x, H - 0.12, z);
    });

    const platform = this._box(8, 0.5, 18, this.mat.concreteDark, 'Platform_East');
    this._add(platform, 10, 0.25, 0);
    const ramp = this._box(2, 0.5, 18, this.mat.steel, 'Platform_Ramp');
    ramp.rotation.z = Math.PI * 0.04;
    this._add(ramp, 6.1, 0.05, 0);
  }

  // East Wall with Smudged Observation Glass Panes
  _buildEastWall(W, H, D) {
    const topStrip = this._box(0.4, 2.2, D, this.mat.concrete, 'Wall_East_Top');
    this._add(topStrip, W / 2 + 0.2, H - 1.1, 0);
    const sideA = this._box(0.4, H, 4, this.mat.concrete, 'Wall_East_SideA');
    this._add(sideA, W / 2 + 0.2, H / 2, -D / 2 + 2);
    const sideB = this._box(0.4, H, 4, this.mat.concrete, 'Wall_East_SideB');
    this._add(sideB, W / 2 + 0.2, H / 2, D / 2 - 2);

    // Realistic Smudged Glass Panes ×3
    for (let i = 0; i < 3; i++) {
      const glassPane = this._box(0.15, H - 2.5, 2.8, this.mat.smudgedGlass, `Glass_Pane_${i}`);
      this._add(glassPane, W / 2 + 0.2, H / 2 - 1, -4.5 + i * 4.5);
    }
  }

  _buildObservationDeck() {
    const deckH = 4.5;
    const slab = this._box(8, 0.35, 18, this.mat.concreteDark, 'ObsDeck_Floor');
    this._add(slab, 10, deckH, 0);

    for (let z = -8; z <= 8; z += 2) {
      const post = this._box(0.12, 1.0, 0.12, this.mat.steel);
      this._add(post, 6.2, deckH + 0.5 + 0.15, z);
    }
    const rail = this._box(0.1, 0.1, 18, this.mat.steel, 'Railing_Top');
    this._add(rail, 6.2, deckH + 1.05, 0);

    for (let s = 0; s < 9; s++) {
      const step = this._box(1.8, 0.15, 0.5, this.mat.steel);
      this._add(step, 8.5, 0.075 + s * 0.5, -8 + s * 0.5);
    }
  }

  _buildBlastDoors() {
    const g = new THREE.Group();
    g.name = 'BlastDoor_North';
    const frame = this._box(4.5, 7.2, 0.6, this.mat.step4Blast, 'Door_Frame');
    frame.position.set(0, 3.6, 0);
    g.add(frame);

    this.blastDoorL = this._box(2.0, 6.8, 0.4, this.mat.blast, 'BlastPanel_L');
    this.blastDoorL.position.set(-1.0, 3.6, 0.15);
    g.add(this.blastDoorL);
    this.blastDoorR = this._box(2.0, 6.8, 0.4, this.mat.blast, 'BlastPanel_R');
    this.blastDoorR.position.set(1.0, 3.6, 0.15);
    g.add(this.blastDoorR);

    const caution = this._box(4.2, 0.4, 0.06, this.mat.caution, 'Caution_Strip');
    caution.position.set(0, 0.2, 0.4);
    g.add(caution);

    this._markInteractive(frame, {
      step: 4,
      name: '[STEP 4] NORTH BLAST DOOR',
      type: 'MECHANICAL SHUTTER',
      desc: 'Final objective door. Requires Step 1 (Keycard), Step 2 (Power), and Step 3 (Keycard Swipe) to open.',
      status: 'LOCKED',
      loopUnlock: 4,
      tags: ['step-4', 'blast-door', 'final'],
    });
    g.position.set(-2, 0, -9.2);
    this.group.add(g);
  }

  // ── REACTOR CORE WITH TOXIC GREEN HAZARD CORE & FUEL RODS ──
  _buildReactorCore() {
    const g = new THREE.Group();
    g.name = 'ReactorCore';

    // 1. Outer Steel Housing Structure
    const outerRing = this._cyl(1.8, 1.9, 6.5, 20, this.mat.steelDark, 'Reactor_Shell');
    outerRing.position.y = 3.25;
    g.add(outerRing);

    for (let y = 1; y < 6.5; y += 1.3) {
      const band = this._cyl(1.95, 1.95, 0.2, 20, this.mat.steel);
      band.position.y = y;
      g.add(band);
    }

    // 2. Transparent Reactor Glass Tube
    const glassTube = this._cyl(1.2, 1.2, 5.8, 20, this.mat.smudgedGlass, 'Reactor_GlassTube');
    glassTube.position.y = 2.9;
    g.add(glassTube);

    // 3. TOXIC GREEN HAZARD LIQUID CORE
    const toxicCore = this._cyl(1.0, 1.0, 5.4, 20, this.mat.toxicLiquid, 'Reactor_ToxicCore');
    toxicCore.position.y = 2.7;
    g.add(toxicCore);
    this.reactorCore = toxicCore;

    // 4. INTERNAL FLOATING FUEL RODS ×3
    this.fuelRods = [];
    const rodAngles = [0, 2.09, 4.19];
    rodAngles.forEach((angle, idx) => {
      const rod = this._cyl(0.12, 0.12, 4.5, 12, this.mat.fuelRod, `FuelRod_${idx}`);
      rod.position.set(Math.sin(angle) * 0.45, 2.7, Math.cos(angle) * 0.45);
      g.add(rod);
      this.fuelRods.push(rod);
    });

    // 5. Biohazard Caution Decal on Base
    const decal = this._box(1.2, 1.2, 0.05, this.mat.biohazardDecal, 'Reactor_BiohazardSign');
    decal.position.set(0, 1.2, 1.85);
    g.add(decal);

    const topCap = this._cyl(1.85, 1.0, 0.6, 20, this.mat.steel, 'Reactor_Cap_Top');
    topCap.position.y = 6.8;
    g.add(topCap);

    const base = this._cyl(2.6, 3.0, 0.6, 20, this.mat.concreteDark, 'Reactor_Base');
    base.position.y = 0.3;
    g.add(base);

    const cautionRing = this._box(6.0, 0.05, 6.0, this.mat.caution, 'Reactor_HazardBorder');
    cautionRing.position.set(0, 0.01, 0);
    g.add(cautionRing);

    this._markInteractive(toxicCore, {
      step: 0,
      name: 'TEMPORAL REACTOR TOXIC CORE (GREEN ☣)',
      type: 'CHRONAL ENERGY SOURCE',
      desc: 'Primary chronal energy core with active toxic hazard liquid and fuel rod array.',
      status: 'UNSTABLE',
      loopUnlock: 3,
      tags: ['reactor', 'toxic', 'objective'],
    });

    g.position.set(-2, 0, 2);
    this.group.add(g);
  }

  _buildControlConsoles() {
    const g = new THREE.Group();
    g.name = 'Console_Bank';

    const desk = this._box(7, 0.9, 1.2, this.mat.panelDetail, 'Desk_Main');
    desk.position.set(0, 0.45, 0);
    g.add(desk);

    for (let i = -2; i <= 2; i++) {
      const screen = this._box(1.1, 0.65, 0.08, this.mat.panel);
      screen.position.set(i * 1.25, 1.3, 0);
      screen.rotation.x = -0.3;
      g.add(screen);

      const crtFace = this._box(0.95, 0.55, 0.04, this.mat.crtScreen);
      crtFace.position.set(i * 1.25, 1.3, -0.04);
      crtFace.rotation.x = -0.3;
      g.add(crtFace);
    }

    const stopBtn = this._cyl(0.18, 0.18, 0.12, 12, this.mat.emergPink, 'EmergencyStop');
    stopBtn.position.set(2.5, 0.96, -0.3);
    g.add(stopBtn);
    this._markInteractive(stopBtn, {
      step: 0,
      name: 'EMERGENCY STOP (MAGENTA)',
      type: 'CONTROL PANEL',
      desc: 'Emergency core shutdown button.',
      status: 'LOCKED',
      loopUnlock: 3,
      tags: ['emergency', 'control'],
    });

    const termBase = this._box(0.6, 0.6, 0.65, this.mat.panelDetail, 'Terminal_CRT');
    termBase.position.set(-2.8, 1.0, -0.3);
    g.add(termBase);
    const termScreen = this._box(0.5, 0.4, 0.05, this.mat.crtScreen, 'Terminal_Screen');
    termScreen.position.set(-2.8, 1.35, -0.58);
    termScreen.rotation.x = -0.25;
    g.add(termScreen);
    this._markInteractive(termBase, {
      step: 0,
      name: 'CRT MAINFRAME TERMINAL (GREEN TEXTURED)',
      type: 'COMPUTER TERMINAL',
      desc: 'Mainframe logs & timeline terminal.',
      status: 'ACTIVE',
      loopUnlock: 1,
      tags: ['terminal', 'data'],
    });

    g.position.set(-3, 0, -4);
    this.group.add(g);

    const t2 = this._box(0.7, 1.2, 0.6, this.mat.dataBlue, 'Terminal_Secondary');
    this._add(t2, 6, 0.6, -7);
    this._markInteractive(t2, {
      step: 0,
      name: 'SECONDARY DATA NODE (BLUE)',
      type: 'DATA TERMINAL',
      desc: 'Sub-station temporal log data node.',
      status: 'ACTIVE',
      loopUnlock: 1,
      tags: ['terminal', 'secondary'],
    });
  }

  _buildBreakers() {
    const g = new THREE.Group();
    g.name = 'BreakerPanels';

    const box1 = this._box(1.4, 2.0, 0.3, this.mat.breakerDecal, 'Breaker_Main');
    box1.position.set(0, 2.5, 0.1);
    g.add(box1);

    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 4; col++) {
        const sw = this._box(0.2, 0.12, 0.14, row < 2 ? this.mat.redLed : this.mat.greenLed);
        sw.position.set(-0.3 + col * 0.2, 1.1 - row * 0.55, 0.22);
        g.add(sw);
      }
    }
    this._markInteractive(box1, {
      step: 2,
      name: '[STEP 2] MAIN BREAKER PANEL (YELLOW TEXTURED)',
      type: 'ELECTRICAL BREAKER',
      desc: 'Primary power distribution. Press [E] to flip breakers and restore facility power grid.',
      status: 'TRIPPED',
      loopUnlock: 2,
      tags: ['step-2', 'breaker', 'power'],
    });

    g.position.set(-11.5, 0, -6);
    g.rotation.y = Math.PI / 2;
    this.group.add(g);
  }

  _buildKeycardReader() {
    const g = new THREE.Group();
    g.name = 'KeycardStation';

    const mount = this._box(0.4, 0.6, 0.2, this.mat.step3Reader, 'Card_Mount');
    mount.position.set(0, 1.4, 0);
    g.add(mount);

    const led = this._box(0.18, 0.12, 0.08, this.mat.redLed, 'Card_LED');
    led.position.set(0, 1.6, 0.12);
    g.add(led);
    this.keycardLED = led;

    this._markInteractive(mount, {
      step: 3,
      name: '[STEP 3] KEYCARD READER (CYAN)',
      type: 'SECURITY TERMINAL',
      desc: 'Level-2 access gate. Swipe your acquired Level-2 Keycard here after restoring power.',
      status: 'LOCKED',
      loopUnlock: 2,
      tags: ['step-3', 'keycard', 'access'],
    });

    g.position.set(-11.5, 0, 2);
    g.rotation.y = Math.PI / 2;
    this.group.add(g);
  }

  _buildCatwalk() {
    const g = new THREE.Group();
    g.name = 'Catwalk';

    const walk = this._box(16, 0.12, 1.5, this.mat.steel, 'Catwalk_Plank');
    walk.position.set(0, 6.0, 0);
    g.add(walk);

    [-0.7, 0.7].forEach((z) => {
      for (let x = -7; x <= 7; x += 2) {
        const post = this._box(0.1, 0.95, 0.1, this.mat.steelDark);
        post.position.set(x, 6.5, z);
        g.add(post);
      }
      const rail = this._box(16, 0.08, 0.08, this.mat.steel);
      rail.position.set(0, 7.0, z);
      g.add(rail);
    });

    g.position.set(0, 0, -3);
    this.group.add(g);
  }

  _buildStoragePillars() {
    const lockerPos = [
      [-10, 0, -8], [-10, 0, -6.5], [-10, 0, -5],
      [10, 0, -8],  [10, 0, -6.5], [10, 0, -5],
    ];
    lockerPos.forEach(([x, , z], i) => {
      const locker = this._box(0.8, 2.1, 0.6, this.mat.steelDark, `Locker_${i}`);
      this._add(locker, x, 1.05, z);
    });
  }

  _buildVentShafts() {
    const crawlFrame = this._box(1.8, 1.2, 0.35, this.mat.ventSteel, 'CrawlSpace_Entry');
    this._add(crawlFrame, -5, 0.6, -8.9);
    this._markInteractive(crawlFrame, {
      step: 0,
      name: 'MAINTENANCE CRAWL SPACE (STEEL)',
      type: 'VENT SHAFT',
      desc: 'Access to maintenance network & Engineering Sector shortcut.',
      status: 'ACTIVE',
      loopUnlock: 1,
      tags: ['shortcut', 'vent'],
    });
  }

  _buildPressurePlates() {
    const platePos = [[-3, 0, -1], [1, 0, 4], [-6, 0, 6]];
    platePos.forEach(([x, , z], i) => {
      const plate = this._box(1.0, 0.08, 1.0, this.mat.plateAmber, `PressurePlate_${i}`);
      this._add(plate, x, 0.04, z);
      this._markInteractive(plate, {
        step: 0,
        name: `PRESSURE PLATE ${String.fromCharCode(65 + i)} (AMBER)`,
        type: 'PUZZLE TRIGGER',
        desc: 'Weight-sensitive floor trigger plate.',
        status: 'IDLE',
        loopUnlock: 1,
        tags: ['puzzle', 'pressure'],
      });
    });
  }

  _buildLabTables() {
    const tblPos = [[-8, 0, -7.5], [-8, 0, -5], [4, 0, -7.5], [4, 0, -5]];
    tblPos.forEach(([x, , z], i) => {
      const tbl = this._box(2.5, 0.9, 1.0, this.mat.panelDetail, `LabTable_${i}`);
      this._add(tbl, x, 0.45, z);
    });

    const keycardMesh = this._box(0.35, 0.06, 0.5, this.mat.step1Keycard, 'Item_Keycard');
    this._add(keycardMesh, -8.3, 0.93, -7.3, 0, 0.4, 0);
    this.keycardMesh = keycardMesh;

    const marker = this._cyl(0.3, 0.3, 0.04, 16, this.mat.step1Keycard, 'Keycard_Marker');
    marker.position.set(-8.3, 1.4, -7.3);
    this.group.add(marker);
    this.keycardMarker = marker;

    this._markInteractive(keycardMesh, {
      step: 1,
      id: 'keycard_item',
      name: '[STEP 1] LEVEL-2 KEYCARD (WHITE/GOLD)',
      type: 'INVENTORY ITEM',
      desc: 'First objective item. Press [E] to pick up Dr. Vance\'s Level-2 security card.',
      status: 'PICKUP',
      loopUnlock: 1,
      tags: ['step-1', 'item', 'keycard'],
    });

    const valveMount = this._box(0.55, 0.55, 0.22, this.mat.valveCobalt, 'Valve_Mount');
    this._add(valveMount, -11.3, 2.5, 6);
    const valveWheel = this._cyl(0.35, 0.35, 0.1, 12, this.mat.valveCobalt, 'Valve_Wheel');
    this._add(valveWheel, -11.2, 2.5, 6, 0, 0, Math.PI / 2);
    this._markInteractive(valveMount, {
      step: 0,
      name: 'COOLANT VALVE (COBALT BLUE)',
      type: 'VALVE SYSTEM',
      desc: 'Main coolant shutoff for reactor secondary loop.',
      status: 'OPEN',
      loopUnlock: 2,
      tags: ['valve', 'coolant'],
    });
  }

  // ── RICH ENVIRONMENTAL REALISM PROPS ────────────────
  _buildEnvironmentProps() {
    // 1. Ceiling Fluorescent Light Fixture Boxes × 4
    const lightBoxPos = [[-5, 7.8, -4], [5, 7.8, -4], [-5, 7.8, 4], [5, 7.8, 4]];
    lightBoxPos.forEach(([x, y, z], i) => {
      const box = this._box(2.8, 0.2, 1.2, this.mat.steelDark, `CeilingLightBox_${i}`);
      this._add(box, x, y, z);
      const lamp = this._box(2.4, 0.08, 0.8, this.mat.fuelRod, `LampGlow_${i}`);
      this._add(lamp, x, y - 0.1, z);
    });

    // 2. Wall Biohazard Decals
    const bioSign1 = this._box(1.0, 1.0, 0.02, this.mat.biohazardDecal);
    this._add(bioSign1, -11.6, 4.0, -7);

    const bioSign2 = this._box(1.0, 1.0, 0.02, this.mat.biohazardDecal);
    this._add(bioSign2, 0, 4.0, -9.0);

    // 3. Floor Condensation Puddles near Reactor & Valve
    const puddle1 = this._cyl(1.8, 1.8, 0.01, 16, this.mat.puddle, 'FloorPuddle_Valve');
    this._add(puddle1, -10.0, 0.01, 5.5);

    const puddle2 = this._cyl(2.2, 2.2, 0.01, 16, this.mat.puddle, 'FloorPuddle_Reactor');
    this._add(puddle2, -2.0, 0.01, 4.8);

    // 4. Overhead Industrial Conduit Pipes
    const pipe1 = this._cyl(0.12, 0.12, 24, 12, this.mat.pipeYellow);
    this._add(pipe1, 0, 7.4, -8.5, 0, 0, Math.PI / 2);

    const pipe2 = this._cyl(0.16, 0.16, 24, 12, this.mat.pipeSilver);
    this._add(pipe2, 0, 7.2, -8.3, 0, 0, Math.PI / 2);

    const pipeWest = this._cyl(0.14, 0.14, 18, 12, this.mat.pipeYellow);
    this._add(pipeWest, -11.5, 7.2, 0, Math.PI / 2, 0, 0);
  }

  update(time, loopState) {
    if (this.keycardMarker && this.keycardMarker.visible) {
      this.keycardMarker.rotation.y = time * 2.0;
      this.keycardMarker.position.y = 1.4 + Math.sin(time * 4.0) * 0.08;
    }

    // Animate Fuel Rods floating inside toxic green reactor core
    if (this.fuelRods) {
      this.fuelRods.forEach((rod, i) => {
        rod.position.y = 2.7 + Math.sin(time * 2.5 + i * 2.0) * 0.25;
      });
    }

    if (this.reactorCore) {
      const scale = 1 + Math.sin(time * 3.5) * 0.05;
      this.reactorCore.scale.set(scale, 1, scale);
    }

    if (this.blastDoorL && this.blastDoorR) {
      const targetX = loopState === 4 ? -2.8 : -1.0;
      this.blastDoorL.position.x += (targetX - this.blastDoorL.position.x) * 0.05;
      this.blastDoorR.position.x += (-targetX - this.blastDoorR.position.x) * 0.05;
    }
    if (this.keycardLED) {
      this.keycardLED.material = loopState >= 2 ? this.mat.greenLed : this.mat.redLed;
    }
  }

  getInteractives() { return this.interactives; }
}
