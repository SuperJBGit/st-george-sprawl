import Phaser from 'phaser';
import { OV_PPM } from '../constants';
import type { WorldScene } from './WorldScene';

const MINI = 210;
const FONT = 'system-ui, Segoe UI, sans-serif';

export class HudScene extends Phaser.Scene {
  private ws!: WorldScene;
  private mini!: Phaser.Textures.CanvasTexture;
  private miniImg!: Phaser.GameObjects.Image;
  private miniFrame!: Phaser.GameObjects.Graphics;
  private full!: Phaser.Textures.CanvasTexture;
  private fullImg!: Phaser.GameObjects.Image;
  private fullBg!: Phaser.GameObjects.Rectangle;
  private loc!: Phaser.GameObjects.Text;
  private street!: Phaser.GameObjects.Text;
  private speed!: Phaser.GameObjects.Text;
  private unit!: Phaser.GameObjects.Text;
  private prompt!: Phaser.GameObjects.Text;
  private help!: Phaser.GameObjects.Text;
  private attrib!: Phaser.GameObjects.Text;
  private fps!: Phaser.GameObjects.Text;
  private helpTimer = 14;
  private keyM!: Phaser.Input.Keyboard.Key;
  private keyH!: Phaser.Input.Keyboard.Key;
  private keyF!: Phaser.Input.Keyboard.Key;

  constructor() { super('hud'); }

  create() {
    this.ws = this.scene.get('world') as WorldScene;
    const ov = this.ws.overview;
    this.mini = this.textures.createCanvas('minimap', MINI, MINI)!;
    this.miniImg = this.add.image(0, 0, 'minimap').setOrigin(0);
    this.miniFrame = this.add.graphics();
    this.full = this.textures.createCanvas('fullmap', ov.width, ov.height)!;
    this.fullBg = this.add.rectangle(0, 0, 10, 10, 0x0e1014, 0.82).setOrigin(0).setVisible(false);
    this.fullImg = this.add.image(0, 0, 'fullmap').setVisible(false);

    const shadow = { offsetX: 0, offsetY: 1, color: '#000', blur: 4, fill: true };
    this.loc = this.add.text(0, 0, '', { fontFamily: FONT, fontSize: '17px', fontStyle: 'bold', color: '#ffffff', shadow });
    this.street = this.add.text(0, 0, '', { fontFamily: FONT, fontSize: '14px', color: '#d9dde6', shadow });
    this.speed = this.add.text(0, 0, '', { fontFamily: FONT, fontSize: '44px', fontStyle: 'bold', color: '#ffffff', shadow }).setOrigin(1, 1);
    this.unit = this.add.text(0, 0, 'km/h', { fontFamily: FONT, fontSize: '14px', color: '#d9dde6', shadow }).setOrigin(1, 1);
    this.prompt = this.add.text(0, 0, '', { fontFamily: FONT, fontSize: '16px', color: '#ffffff', backgroundColor: '#000000aa', padding: { x: 10, y: 6 } }).setOrigin(0.5, 1);
    this.help = this.add.text(16, 14,
      'WASD / arrows  move · drive\nE  get in / out of a car\nSpace  handbrake (drift)\nShift  sprint\nM  map   L  labels   R  respawn\nH  hide this help',
      { fontFamily: FONT, fontSize: '13px', color: '#ffffff', backgroundColor: '#00000088', padding: { x: 10, y: 8 }, lineSpacing: 3 });
    this.attrib = this.add.text(0, 0, this.ws.world.attribution, { fontFamily: FONT, fontSize: '10px', color: '#ffffffcc', backgroundColor: '#00000066', padding: { x: 4, y: 2 } }).setOrigin(1, 1);
    this.fps = this.add.text(0, 0, '', { fontFamily: 'monospace', fontSize: '11px', color: '#9fe39f' }).setOrigin(1, 0).setVisible(false);

    this.keyM = this.input.keyboard!.addKey('M');
    this.keyH = this.input.keyboard!.addKey('H');
    this.keyF = this.input.keyboard!.addKey('F');
    this.scale.on('resize', () => this.layout());
    this.layout();
  }

  private layout() {
    const { width: w, height: h } = this.scale;
    this.miniImg.setPosition(16, h - 16 - MINI);
    this.miniFrame.clear().lineStyle(3, 0x0e1014, 0.9).strokeRoundedRect(16, h - 16 - MINI, MINI, MINI, 6);
    this.loc.setPosition(16, h - 16 - MINI - 46);
    this.street.setPosition(16, h - 16 - MINI - 24);
    this.speed.setPosition(w - 70, h - 26);
    this.unit.setPosition(w - 22, h - 34);
    this.prompt.setPosition(w / 2, h - 40);
    this.attrib.setPosition(w - 6, h - 4);
    this.fps.setPosition(w - 8, 8);
    this.fullBg.setSize(w, h);
    const ov = this.ws.overview;
    const sc = Math.min((w * 0.92) / ov.width, (h * 0.92) / ov.height);
    this.fullImg.setPosition(w / 2, h / 2).setScale(sc);
  }

  update(_t: number, deltaMs: number) {
    const ws = this.ws;
    const f = ws.focus;
    if (Phaser.Input.Keyboard.JustDown(this.keyH)) this.helpTimer = this.help.visible ? 0 : 9999;
    if (Phaser.Input.Keyboard.JustDown(this.keyF)) this.fps.setVisible(!this.fps.visible);
    this.helpTimer -= deltaMs / 1000;
    this.help.setVisible(this.helpTimer > 0);

    this.loc.setText(ws.location.building);
    this.street.setText(ws.location.street);
    if (!ws.location.building) { this.loc.setText(ws.location.street); this.street.setText(''); }
    const drv = ws.driving;
    this.speed.setVisible(!!drv).setText(drv ? `${Math.round(Math.abs(drv.forward) * 3.6)}` : '');
    this.unit.setVisible(!!drv);
    this.prompt.setVisible(!!ws.prompt).setText(ws.prompt);
    if (this.fps.visible) {
      const d = ws.debug;
      this.fps.setText(`${Math.round(this.game.loop.actualFps)} fps · ${d.buildings} bldg · ${d.chunks} chunks`);
    }

    // minimap: map-up, zooms out while driving
    const ctx = this.mini.getContext();
    const spanM = drv ? 520 : 320;
    const src = spanM * OV_PPM;
    ctx.fillStyle = '#2a2c31';
    ctx.fillRect(0, 0, MINI, MINI);
    ctx.drawImage(ws.overview, f.x * OV_PPM - src / 2, f.y * OV_PPM - src / 2, src, src, 0, 0, MINI, MINI);
    this.arrow(ctx, MINI / 2, MINI / 2, ws.heading, 8);
    this.mini.refresh();

    // full map
    const open = this.keyM.isDown || this.fullOpen(this.keyM);
    this.fullBg.setVisible(open); this.fullImg.setVisible(open);
    if (open) {
      const fc = this.full.getContext();
      fc.drawImage(ws.overview, 0, 0);
      this.arrow(fc, f.x * OV_PPM, f.y * OV_PPM, ws.heading, 11);
      this.full.refresh();
    }
  }

  private mapToggled = false;
  /** M toggles the full map (tap), or hold it. */
  private fullOpen(k: Phaser.Input.Keyboard.Key) {
    if (Phaser.Input.Keyboard.JustDown(k)) this.mapToggled = !this.mapToggled;
    return this.mapToggled;
  }

  private arrow(ctx: CanvasRenderingContext2D, x: number, y: number, h: number, s: number) {
    ctx.save();
    ctx.translate(x, y); ctx.rotate(h);
    ctx.beginPath(); ctx.moveTo(s, 0); ctx.lineTo(-s * 0.7, s * 0.65); ctx.lineTo(-s * 0.35, 0); ctx.lineTo(-s * 0.7, -s * 0.65); ctx.closePath();
    ctx.fillStyle = '#ffd23f'; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = '#1a1a1a'; ctx.stroke();
    ctx.restore();
  }
}
