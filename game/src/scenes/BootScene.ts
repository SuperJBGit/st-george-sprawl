import Phaser from 'phaser';
import { makeTextures } from '../gfx/textures';

export class BootScene extends Phaser.Scene {
  constructor() { super('boot'); }

  preload() {
    const { width, height } = this.scale;
    const t = this.add.text(width / 2, height / 2, 'Loading campus…', { fontFamily: 'system-ui, sans-serif', fontSize: '20px', color: '#e8e6e0' }).setOrigin(0.5);
    this.load.on('progress', (p: number) => t.setText(`Loading campus… ${Math.round(p * 100)}%`));
    this.load.json('world', 'world.json');
  }

  create() {
    makeTextures(this);
    this.scene.start('world');
  }
}
