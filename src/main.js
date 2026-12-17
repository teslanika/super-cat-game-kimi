import Phaser from 'phaser';
import './style.css';
import { GameScene } from './GameScene.js';

const game = new Phaser.Game({
  title: 'Pixel Cat',
  type: Phaser.AUTO,
  pixelArt: true,
  backgroundColor: '#5c94fc',
  scale: {
    parent: 'game-container',
    mode: Phaser.Scale.NONE,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: 480,
    height: 272,
    zoom: Phaser.Scale.MAX_ZOOM,
  },
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { y: 980 },
      debug: false,
    },
  },
  scene: [GameScene],
});

game.scale.on(Phaser.Scale.Events.RESIZE, () => {
  if (game.scale.getMaxZoom() !== game.scale.zoom) {
    game.scale.setMaxZoom();
  }
});

window.__game = game;

if (import.meta.hot) {
  import.meta.hot.dispose(() => game.destroy(true));
}
