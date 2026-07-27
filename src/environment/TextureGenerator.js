import * as THREE from 'three';

/**
 * TextureGenerator — Procedurally generates high-quality PBR textures,
 * normal maps, glass smudge maps, biohazard decals, and control panel maps.
 */
export class TextureGenerator {
  /**
   * Procedural Scratched & Smudged Glass Texture
   */
  static createGlassTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    // Tinted transparent base
    ctx.fillStyle = 'rgba(180, 210, 240, 0.12)';
    ctx.fillRect(0, 0, 512, 512);

    // Fingerprint smudges & wipe streaks
    for (let i = 0; i < 30; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      const r = 20 + Math.random() * 40;
      const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
      grad.addColorStop(0, 'rgba(255, 255, 255, 0.08)');
      grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Hairline scratches
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 40; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      const len = 15 + Math.random() * 35;
      const angle = Math.random() * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(angle) * len, y + Math.sin(angle) * len);
      ctx.stroke();
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    return texture;
  }

  /**
   * Procedural Biohazard Warning Decal (☣ Radioactive Toxic Symbol)
   */
  static createBiohazardDecalTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    // Dark industrial yellow diamond box
    ctx.fillStyle = '#ca8a04';
    ctx.fillRect(0, 0, 256, 256);

    ctx.strokeStyle = '#18181b';
    ctx.lineWidth = 6;
    ctx.strokeRect(8, 8, 240, 240);

    // Draw ☣ Biohazard Symbol in center
    ctx.fillStyle = '#18181b';
    const cx = 128, cy = 110, r = 36;
    for (let i = 0; i < 3; i++) {
      const angle = (i * 120 - 90) * (Math.PI / 180);
      const bx = cx + Math.cos(angle) * 32;
      const by = cy + Math.sin(angle) * 32;
      ctx.beginPath();
      ctx.arc(bx, by, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Cutout center hole
    ctx.fillStyle = '#ca8a04';
    ctx.beginPath();
    ctx.arc(cx, cy, 22, 0, Math.PI * 2);
    ctx.fill();

    // Center pin
    ctx.fillStyle = '#18181b';
    ctx.beginPath();
    ctx.arc(cx, cy, 10, 0, Math.PI * 2);
    ctx.fill();

    // Text label
    ctx.fillStyle = '#18181b';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('BIOHAZARD LEVEL 4', 128, 185);
    ctx.font = 'bold 12px monospace';
    ctx.fillText('TEMPORAL ANOMALY CORE', 128, 210);

    const texture = new THREE.CanvasTexture(canvas);
    return texture;
  }

  /**
   * Procedural Scratched Steel & Rust Texture
   */
  static createScratchedMetalTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    // Brushed metal gray
    ctx.fillStyle = '#4b5563';
    ctx.fillRect(0, 0, 256, 256);

    // Metal brush lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 1;
    for (let y = 0; y < 256; y += 2) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(256, y); ctx.stroke();
    }

    // Weathered rust spots at edges
    ctx.fillStyle = 'rgba(120, 53, 15, 0.4)';
    for (let i = 0; i < 15; i++) {
      const x = Math.random() * 256;
      const y = Math.random() * 256;
      ctx.beginPath();
      ctx.arc(x, y, 6 + Math.random() * 14, 0, Math.PI * 2);
      ctx.fill();
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    return texture;
  }

  /**
   * Procedural Desk Control Console Texture (Dials & Switches)
   */
  static createDeskControlsTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, 256, 128);

    // Analog dial meters
    for (let i = 0; i < 4; i++) {
      const x = 35 + i * 60;
      const y = 40;
      ctx.fillStyle = '#0284c7';
      ctx.beginPath(); ctx.arc(x, y, 20, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2; ctx.stroke();

      // Needle pointer
      ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 12, y - 10); ctx.stroke();
    }

    // Toggle switch row
    for (let i = 0; i < 8; i++) {
      const x = 20 + i * 28;
      ctx.fillStyle = i % 2 === 0 ? '#22c55e' : '#eab308';
      ctx.fillRect(x, 85, 14, 25);
      ctx.strokeStyle = '#000000'; ctx.lineWidth = 1; ctx.strokeRect(x, 85, 14, 25);
    }

    const texture = new THREE.CanvasTexture(canvas);
    return texture;
  }

  /**
   * Existing base textures
   */
  static createConcreteTexture() {
    const canvas = document.createElement('canvas'); canvas.width = 512; canvas.height = 512;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#6b7280'; ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 40000; i++) {
      const x = Math.random() * 512, y = Math.random() * 512, val = Math.floor(80 + Math.random() * 60);
      ctx.fillStyle = `rgba(${val},${val},${val},0.12)`; ctx.fillRect(x, y, 2, 2);
    }
    ctx.strokeStyle = 'rgba(30, 35, 45, 0.45)'; ctx.lineWidth = 3;
    for (let y = 0; y <= 512; y += 128) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke();
      for (let x = 64; x < 512; x += 128) {
        ctx.fillStyle = 'rgba(20, 25, 35, 0.6)'; ctx.beginPath(); ctx.arc(x, y + 16, 4, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(x, y - 16, 4, 0, Math.PI * 2); ctx.fill();
      }
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping; texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(4, 2);
    return texture;
  }

  static createConcreteBumpMap() {
    const canvas = document.createElement('canvas'); canvas.width = 256; canvas.height = 256;
    const ctx = canvas.getContext('2d'); ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 20000; i++) {
      const x = Math.random() * 256, y = Math.random() * 256, val = Math.floor(Math.random() * 255);
      ctx.fillStyle = `rgb(${val},${val},${val})`; ctx.fillRect(x, y, 1, 1);
    }
    const bumpMap = new THREE.CanvasTexture(canvas);
    bumpMap.wrapS = THREE.RepeatWrapping; bumpMap.wrapT = THREE.RepeatWrapping;
    bumpMap.repeat.set(4, 2);
    return bumpMap;
  }

  static createFloorTexture() {
    const canvas = document.createElement('canvas'); canvas.width = 512; canvas.height = 512;
    const ctx = canvas.getContext('2d'); ctx.fillStyle = '#374151'; ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = '#1f2937'; ctx.lineWidth = 4;
    for (let i = 0; i <= 512; i += 128) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 512); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(512, i); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(156, 163, 175, 0.15)'; ctx.lineWidth = 2;
    for (let x = 0; x < 512; x += 16) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 512, 512); ctx.stroke();
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping; texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(6, 6);
    return texture;
  }

  static createCautionTexture() {
    const canvas = document.createElement('canvas'); canvas.width = 256; canvas.height = 64;
    const ctx = canvas.getContext('2d'); ctx.fillStyle = '#eab308'; ctx.fillRect(0, 0, 256, 64);
    ctx.fillStyle = '#18181b';
    for (let x = -64; x < 320; x += 32) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 16, 0); ctx.lineTo(x - 16, 64); ctx.lineTo(x - 32, 64); ctx.closePath(); ctx.fill();
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping; texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(4, 1);
    return texture;
  }

  static createCRTTexture() {
    const canvas = document.createElement('canvas'); canvas.width = 256; canvas.height = 256;
    const ctx = canvas.getContext('2d'); ctx.fillStyle = '#052e16'; ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    for (let y = 0; y < 256; y += 4) ctx.fillRect(0, y, 256, 2);
    ctx.fillStyle = '#22c55e'; ctx.font = 'bold 12px monospace';
    ctx.fillText('FACILITY ΣIGMA-7 MAIN', 16, 30); ctx.fillText('--------------------', 16, 45);
    ctx.fillText('> REACTOR: ONLINE', 16, 65); ctx.fillText('> CHRONAL MATRIX: 98%', 16, 85);
    const texture = new THREE.CanvasTexture(canvas);
    return texture;
  }

  static createBreakerDecalTexture() {
    const canvas = document.createElement('canvas'); canvas.width = 256; canvas.height = 256;
    const ctx = canvas.getContext('2d'); ctx.fillStyle = '#ca8a04'; ctx.fillRect(0, 0, 256, 256);
    ctx.lineWidth = 8; ctx.strokeStyle = '#18181b'; ctx.strokeRect(4, 4, 248, 248);
    ctx.fillStyle = '#dc2626'; ctx.fillRect(16, 16, 224, 40);
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 18px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('DANGER', 128, 42);
    ctx.fillStyle = '#18181b'; ctx.font = 'bold 12px monospace'; ctx.fillText('HIGH VOLTAGE 480V', 128, 80);
    const texture = new THREE.CanvasTexture(canvas);
    return texture;
  }
}
