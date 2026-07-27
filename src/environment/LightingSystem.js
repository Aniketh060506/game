import * as THREE from 'three';

/**
 * LightingSystem — High-Brightness Grounded Cold War Industrial Facility Lighting.
 * Flooded with bright overhead fluorescent grid lights and warm tungsten fill.
 */
export class LightingSystem {
  constructor(scene) {
    this.scene = scene;
    this.lights = {};
    this.flickerLights = [];
    this.time = 0;
    this._build();
  }

  _build() {
    // ── High Ambient Fill (bright clean visibility) ─────
    this.lights.ambient = new THREE.AmbientLight(0x455060, 3.2);
    this.scene.add(this.lights.ambient);

    // ── Sky / Ground Hemisphere Light ───────────────
    this.lights.hemi = new THREE.HemisphereLight(0x758599, 0x3d4652, 2.5);
    this.scene.add(this.lights.hemi);

    // ── Primary Overhead Fluorescent Grid (Directional) ──
    this.lights.mainKey = new THREE.DirectionalLight(0xffffff, 3.5);
    this.lights.mainKey.position.set(6, 16, 8);
    this.lights.mainKey.castShadow = true;
    this.lights.mainKey.shadow.mapSize.set(1024, 1024);
    this.lights.mainKey.shadow.camera.near = 0.5;
    this.lights.mainKey.shadow.camera.far = 40;
    this.lights.mainKey.shadow.camera.left = -15;
    this.lights.mainKey.shadow.camera.right = 15;
    this.lights.mainKey.shadow.camera.top = 14;
    this.lights.mainKey.shadow.camera.bottom = -14;
    this.lights.mainKey.shadow.bias = -0.0005;
    this.scene.add(this.lights.mainKey);

    // ── Secondary Overhead Fill Light (Opposite Angle) ──
    this.lights.fillKey = new THREE.DirectionalLight(0xdce6f0, 2.0);
    this.lights.fillKey.position.set(-10, 14, -8);
    this.scene.add(this.lights.fillKey);

    // ── Warm Industrial Work Lamp (Tungsten) ───────────
    this.lights.tungstenWork = new THREE.PointLight(0xffdb99, 8.0, 25, 1.5);
    this.lights.tungstenWork.position.set(-3, 3.5, -4);
    this.scene.add(this.lights.tungstenWork);

    // ── Reactor Core Functional Indicator Light ─────────
    this.lights.reactor = new THREE.PointLight(0xffe5b4, 7.0, 25, 1.5);
    this.lights.reactor.position.set(-2, 3.5, 2);
    this.scene.add(this.lights.reactor);

    // ── Catwalk Overhead Industrial Lamp ─────────────
    this.lights.catwalk = new THREE.SpotLight(0xfff0d6, 5.0, 22, 0.8, 0.8, 1.5);
    this.lights.catwalk.position.set(0, 7.5, -3);
    this.lights.catwalk.target.position.set(0, 0, -3);
    this.scene.add(this.lights.catwalk);
    this.scene.add(this.lights.catwalk.target);

    // ── Industrial Warning Lamps (Red low-wattage indicators) ─
    const emergPos = [[-8, 7.5, -3], [0, 7.5, -3], [8, 7.5, -3],
                       [-8, 7.5, 4],  [0, 7.5, 4],  [8, 7.5, 4]];
    this.lights.emergency = emergPos.map((pos, i) => {
      const l = new THREE.PointLight(0xd93838, 2.5, 12, 2);
      l.position.set(...pos);
      this.scene.add(l);
      this.flickerLights.push({ light: l, phase: i * 1.1, active: false });
      return l;
    });
  }

  // Called when loop state changes
  applyLoopState(loopState) {
    switch (loopState) {
      case 1: // Normal / Emergency power
        this.lights.ambient.intensity      = 3.2;
        this.lights.hemi.intensity         = 2.5;
        this.lights.mainKey.intensity      = 3.5;
        this.lights.fillKey.intensity      = 2.0;
        this.lights.tungstenWork.intensity = 8.0;
        this.lights.reactor.intensity      = 7.0;
        this.lights.catwalk.intensity      = 5.0;
        this.flickerLights.forEach(f => { f.active = false; f.light.intensity = 1.0; });
        break;

      case 2: // Rift Active – industrial warning lights
        this.lights.ambient.intensity      = 2.2;
        this.lights.hemi.intensity         = 1.8;
        this.lights.mainKey.intensity      = 2.0;
        this.lights.fillKey.intensity      = 1.2;
        this.lights.tungstenWork.intensity = 5.0;
        this.lights.reactor.intensity      = 10.0;
        this.lights.catwalk.intensity      = 3.0;
        this.flickerLights.forEach(f => { f.active = true; });
        break;

      case 3: // Chronal Glitch
        this.lights.ambient.intensity      = 1.8;
        this.lights.hemi.intensity         = 1.4;
        this.lights.mainKey.intensity      = 1.5;
        this.lights.fillKey.intensity      = 1.0;
        this.lights.tungstenWork.intensity = 4.0;
        this.lights.reactor.intensity      = 8.0;
        this.lights.catwalk.intensity      = 2.0;
        this.flickerLights.forEach(f => { f.active = true; });
        break;

      case 4: // Power Restored – ultra bright
        this.lights.ambient.intensity      = 4.0;
        this.lights.hemi.intensity         = 3.0;
        this.lights.mainKey.intensity      = 4.5;
        this.lights.fillKey.intensity      = 3.0;
        this.lights.tungstenWork.intensity = 10.0;
        this.lights.reactor.intensity      = 6.0;
        this.lights.catwalk.intensity      = 6.0;
        this.flickerLights.forEach(f => { f.active = false; f.light.intensity = 2.0; });
        break;
    }
  }

  update(dt, loopState) {
    this.time += dt;
    const t = this.time;

    this.flickerLights.forEach((f) => {
      if (!f.active) return;
      const noise = Math.sin(t * 8.0 + f.phase) * Math.sin(t * 14.0 + f.phase * 2);
      f.light.intensity = noise > 0.15 ? (loopState === 3 ? 2.0 : 3.5) : 0.5;
    });
  }
}
