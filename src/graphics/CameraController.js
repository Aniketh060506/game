import * as THREE from 'three';

/**
 * CameraController — Single-Person First-Person Controller (FPS mode only).
 * Features WASD movement, Mouse Look with Pointer Lock, SPACE key jumping,
 * gravity, and 3D obstacle collision bounds.
 */
export class CameraController {
  constructor(camera, canvas) {
    this.camera = camera;
    this.canvas = canvas;

    // FPS state
    this.pos       = new THREE.Vector3(0, 1.7, 6.0); // start near lab center
    this.yaw       = 0;
    this.pitch     = 0;
    this.moveSpeed = 6.0;

    // Jump / Gravity Physics
    this.yVel        = 0;
    this.gravity     = 18.0;
    this.jumpImpulse = 6.5;
    this.isGrounded  = true;
    this.eyeHeight   = 1.7;

    this.keys          = {};
    this.pointerLocked = false;

    this._bindEvents();
  }

  _bindEvents() {
    // Keyboard inputs
    window.addEventListener('keydown', (e) => {
      this.keys[e.code] = true;

      // Jump on SPACE
      if (e.code === 'Space' && this.isGrounded) {
        this.yVel = this.jumpImpulse;
        this.isGrounded = false;
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
    });

    // Pointer lock on canvas click
    document.addEventListener('pointerlockchange', () => {
      this.pointerLocked = document.pointerLockElement === this.canvas;
    });

    this.canvas.addEventListener('click', () => {
      if (!this.pointerLocked) {
        this.canvas.requestPointerLock();
      }
    });

    // Mouse look
    document.addEventListener('mousemove', (e) => {
      if (!this.pointerLocked) return;
      this.yaw   -= e.movementX * 0.002;
      this.pitch  = Math.max(-1.3, Math.min(1.3, this.pitch - e.movementY * 0.002));
    });
  }

  update(dt) {
    // ── 1. Horizontal WASD Movement ────────────────────
    const speed = this.moveSpeed * dt;
    const forward = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
    const right   = new THREE.Vector3(Math.cos(this.yaw), 0, -Math.sin(this.yaw));

    const moveDelta = new THREE.Vector3();
    if (this.keys['KeyW'] || this.keys['ArrowUp'])    moveDelta.addScaledVector(forward, speed);
    if (this.keys['KeyS'] || this.keys['ArrowDown'])  moveDelta.addScaledVector(forward, -speed);
    if (this.keys['KeyA'] || this.keys['ArrowLeft'])  moveDelta.addScaledVector(right, -speed);
    if (this.keys['KeyD'] || this.keys['ArrowRight']) moveDelta.addScaledVector(right, speed);

    this.pos.add(moveDelta);

    // ── 2. Gravity & Jumping Physics ───────────────────
    this.yVel -= this.gravity * dt;
    this.pos.y += this.yVel * dt;

    // Calculate ground height based on position (floor vs raised platform)
    let groundHeight = 0.0;
    // East raised platform bounds: X in [6, 14], Z in [-9, 9]
    if (this.pos.x > 6.0 && this.pos.x < 14.0 && this.pos.z > -9.0 && this.pos.z < 9.0) {
      groundHeight = 0.5; // platform height
    }

    const minEyeY = groundHeight + this.eyeHeight;
    if (this.pos.y <= minEyeY) {
      this.pos.y = minEyeY;
      this.yVel = 0;
      this.isGrounded = true;
    }

    // ── 3. Room & Obstacle Collisions ──────────────────
    // Room perimeter bounds
    this.pos.x = Math.max(-11.2, Math.min(11.2, this.pos.x));
    this.pos.z = Math.max(-8.2,  Math.min(8.2,  this.pos.z));

    // Reactor Core cylinder collision: Center (-2, 2), radius ~ 2.0
    const rx = this.pos.x - (-2.0);
    const rz = this.pos.z - (2.0);
    const rDist = Math.sqrt(rx * rx + rz * rz);
    if (rDist < 2.2) {
      const push = (2.2 - rDist);
      this.pos.x += (rx / rDist) * push;
      this.pos.z += (rz / rDist) * push;
    }

    // U-Console Desk box collision: Center (-3, -4), width 7.5, depth 1.6
    if (Math.abs(this.pos.x - (-3)) < 4.0 && Math.abs(this.pos.z - (-4)) < 1.2) {
      const dx = this.pos.x - (-3);
      const dz = this.pos.z - (-4);
      if (Math.abs(dx) > Math.abs(dz)) {
        this.pos.x = -3 + Math.sign(dx) * 4.0;
      } else {
        this.pos.z = -4 + Math.sign(dz) * 1.2;
      }
    }

    // ── 4. Apply to Camera ─────────────────────────────
    this.camera.position.copy(this.pos);
    this.camera.rotation.order = 'YXZ';
    this.camera.rotation.y = this.yaw;
    this.camera.rotation.x = this.pitch;
  }
}
