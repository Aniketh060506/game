import * as THREE from 'three';

/**
 * ParticleSystem — Subtle, realistic dust particles & industrial fog.
 */
export class ParticleSystem {
  constructor(scene) {
    this.scene = scene;
    this.systems = [];
    this.fogMeshes = [];
    this._buildDustParticles();
    this.time = 0;
  }

  _buildDustParticles() {
    // Subtle ambient dust motes floating in room light
    const COUNT = 140;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(COUNT * 3);

    for (let i = 0; i < COUNT; i++) {
      pos[i * 3]     = (Math.random() - 0.5) * 22;
      pos[i * 3 + 1] = Math.random() * 7.5;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 16;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));

    const mat = new THREE.PointsMaterial({
      color: 0xd29922,
      size: 0.04,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.25,
      depthWrite: false,
    });

    const points = new THREE.Points(geo, mat);
    points.name = 'DustParticles';
    this.scene.add(points);

    this.systems.push({ points, geo, pos, count: COUNT });
  }

  applyLoopState() {}

  update(dt) {
    this.time += dt;
    const t = this.time;

    const sys = this.systems[0];
    if (sys) {
      const pos = sys.pos;
      for (let i = 0; i < sys.count; i++) {
        pos[i * 3 + 1] += Math.sin(t * 0.5 + i) * 0.002;
      }
      sys.geo.attributes.position.needsUpdate = true;
    }
  }
}
