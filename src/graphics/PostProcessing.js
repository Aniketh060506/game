import * as THREE from 'three';
import {
  EffectComposer, RenderPass,
  BloomEffect, EffectPass,
  ChromaticAberrationEffect,
  VignetteEffect,
} from 'postprocessing';

/**
 * PostProcessing — manages the EffectComposer pipeline.
 * Bloom + chromatic aberration + vignette, tuned per loop state.
 */
export class PostProcessing {
  constructor(renderer, scene, camera) {
    this.renderer = renderer;
    this.scene    = scene;
    this.camera   = camera;
    this._build();
  }

  _build() {
    this.composer = new EffectComposer(this.renderer);

    // Render pass
    this.renderPass = new RenderPass(this.scene, this.camera);
    this.composer.addPass(this.renderPass);

    // Bloom
    this.bloom = new BloomEffect({
      intensity: 1.2,
      mipmapBlur: true,
      luminanceSmoothing: 0.025,
    });
    this.bloom.luminanceMaterial.threshold = 0.55;

    // Chromatic aberration
    this.chroma = new ChromaticAberrationEffect({
      offset: new THREE.Vector2(0.0004, 0.0004),
    });

    // Vignette
    this.vignette = new VignetteEffect({
      offset: 0.4,
      darkness: 0.7,
    });

    this.fxPass = new EffectPass(this.camera, this.bloom, this.chroma, this.vignette);
    this.composer.addPass(this.fxPass);
  }

  applyLoopState(loopState) {
    switch (loopState) {
      case 1:
        this.bloom.intensity = 0.6;
        this.bloom.luminanceMaterial.threshold = 0.7;
        this.chroma.offset.set(0.0002, 0.0002);
        this.vignette.uniforms.get('darkness').value = 0.85;
        break;
      case 2:
        this.bloom.intensity = 2.0;
        this.bloom.luminanceMaterial.threshold = 0.45;
        this.chroma.offset.set(0.0006, 0.0006);
        this.vignette.uniforms.get('darkness').value = 0.75;
        break;
      case 3:
        this.bloom.intensity = 2.8;
        this.bloom.luminanceMaterial.threshold = 0.3;
        this.chroma.offset.set(0.004, 0.002);
        this.vignette.uniforms.get('darkness').value = 0.95;
        break;
      case 4:
        this.bloom.intensity = 1.4;
        this.bloom.luminanceMaterial.threshold = 0.5;
        this.chroma.offset.set(0.0001, 0.0001);
        this.vignette.uniforms.get('darkness').value = 0.5;
        break;
    }
  }

  update(loopState, time) {
    // Animate chroma in loop 3 (glitch flicker)
    if (loopState === 3) {
      const glitch = Math.abs(Math.sin(time * 17) * Math.sin(time * 3.7));
      this.chroma.offset.set(glitch * 0.008, glitch * 0.003);
    }
  }

  render() {
    this.composer.render();
  }

  setSize(w, h) {
    this.composer.setSize(w, h);
  }
}
