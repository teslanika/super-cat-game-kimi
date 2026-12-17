import Phaser from 'phaser';
import { bakePixelArt, TILE_INDEX } from './pixelArt.js';
import { buildLevel1, TILE_SIZE } from './level1.js';
import { Player, Goomba, Koopa, Mushroom } from './entities.js';
import { Chiptune } from './audio.js';

const SOLID_TILES = [
  TILE_INDEX.ground,
  TILE_INDEX.brick,
  TILE_INDEX.qblock,
  TILE_INDEX.qblock_alt,
  TILE_INDEX.used,
  TILE_INDEX.pipe_tl,
  TILE_INDEX.pipe_tr,
  TILE_INDEX.pipe_bl,
  TILE_INDEX.pipe_br,
  TILE_INDEX.stone,
];

export class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
  }

  create() {
    bakePixelArt(this);
    this.createAnimations();

    const level = buildLevel1();
    this.level = level;
    this.blockMeta = level.blocks;
    this.qblockTiles = [];

    const map = this.make.tilemap({ data: level.data, tileWidth: TILE_SIZE, tileHeight: TILE_SIZE });
    const tiles = map.addTilesetImage('tiles', 'tiles', TILE_SIZE, TILE_SIZE);
    this.groundLayer = map.createLayer(0, tiles).setDepth(3);
    this.groundLayer.setCollision(SOLID_TILES);

    for (let y = 0; y < level.data.length; y++) {
      for (let x = 0; x < level.data[y].length; x++) {
        if (level.data[y][x] === TILE_INDEX.qblock) this.qblockTiles.push({ x, y, frame: 0 });
      }
    }

    this.time.addEvent({
      delay: 320,
      loop: true,
      callback: () => {
        for (const q of this.qblockTiles) {
          q.frame = 1 - q.frame;
          this.groundLayer.putTileAt(q.frame ? TILE_INDEX.qblock_alt : TILE_INDEX.qblock, q.x, q.y);
        }
      },
    });

    this.buildScenery(level);

    this.physics.world.setBounds(0, 0, level.width, level.height + 96);
    this.physics.world.gravity.y = 980;

    this.cameras.main.setBounds(0, 0, level.width, level.height);
    this.cameras.main.setBackgroundColor('#5c94fc');
    this.cameras.main.fadeIn(400, 0, 0, 0);

    this.player = new Player(this, level.spawn.x, level.spawn.y);
    this.cameras.main.startFollow(this.player, true, 0.15, 0.15);
    this.cameras.main.setDeadzone(70, 0);

    this.enemies = this.physics.add.group();
    this.items = this.physics.add.group();
    this.coins = this.physics.add.group();

    for (const pos of level.goombas) this.enemies.add(new Goomba(this, pos.x, pos.y));
    for (const pos of level.koopas) this.enemies.add(new Koopa(this, pos.x, pos.y));
    for (const pos of level.coins) this.spawnCoin(pos.x, pos.y);

    this.flagPole = this.physics.add.staticSprite(level.flag.x, level.flag.y - 5 * TILE_SIZE, 'items', 'flag');
    this.flagPole.body.setSize(8, 160, true);
    this.flagPole.setVisible(false);

    this.physics.add.collider(this.player, this.groundLayer, this.onPlayerTileCollide, null, this);
    this.physics.add.collider(this.enemies, this.groundLayer);
    this.physics.add.collider(this.enemies, this.enemies, this.onEnemyCollide, null, this);
    this.physics.add.collider(this.items, this.groundLayer);
    this.physics.add.overlap(this.player, this.enemies, this.onPlayerEnemy, null, this);
    this.physics.add.overlap(this.player, this.coins, this.onPlayerCoin, null, this);
    this.physics.add.overlap(this.player, this.items, this.onPlayerItem, null, this);
    this.physics.add.overlap(this.player, this.flagPole, this.onFlagpole, null, this);

    this.score = 0;
    this.coinCount = 0;
    this.lives = 3;
    this.timeLeft = 300;
    this.started = false;
    this.transitioning = false;
    this.finished = false;
    this.shellCombo = 0;

    this.buildHud();
    this.setupInput();

    this.sfx = new Chiptune(this);
    this.showStartScreen();

    this.timerEvent = this.time.addEvent({
      delay: 1000,
      loop: true,
      paused: true,
      callback: () => {
        if (!this.started || this.transitioning || this.finished) return;
        this.timeLeft = Math.max(0, this.timeLeft - 1);
        this.refreshHud();
        if (this.timeLeft === 0) this.loseLife();
      },
    });

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.sfx?.destroy();
    });
  }

  createAnimations() {
    for (const key of ['small-walk', 'big-walk', 'coin-spin']) {
      if (this.anims.exists(key)) this.anims.remove(key);
    }
    this.anims.create({
      key: 'small-walk',
      frames: [{ key: 'hero', frame: 'small-idle' }, { key: 'hero', frame: 'small-walk' }],
      frameRate: 6,
      repeat: -1,
    });
    this.anims.create({
      key: 'big-walk',
      frames: [{ key: 'hero', frame: 'big-idle' }, { key: 'hero', frame: 'big-walk' }],
      frameRate: 6,
      repeat: -1,
    });
    this.anims.create({
      key: 'coin-spin',
      frames: this.anims.generateFrameNames('items', { prefix: 'coin-', start: 0, end: 3 }),
      frameRate: 8,
      repeat: -1,
    });
  }

  buildScenery(level) {
    for (const h of level.hills) {
      this.add.image(h.x, h.y, 'items', 'hill').setOrigin(0.5, 1).setDepth(0);
    }
    for (const b of level.bushes) {
      this.add.image(b.x, b.y, 'items', 'bush').setOrigin(0.5, 1).setDepth(1);
    }
    for (const c of level.clouds) {
      this.add.image(c.x, c.y, 'items', 'cloud').setOrigin(0.5, 0).setScrollFactor(0.55, 1).setDepth(0);
    }
    this.add.image(level.castle.x, level.castle.y, 'items', 'castle').setOrigin(0, 1).setDepth(1);

    const poleX = level.flag.x - 5;
    const poleTop = level.flag.y - 10 * TILE_SIZE;
    this.add.rectangle(poleX, poleTop, 2, 10 * TILE_SIZE, 0x2e8b3a).setOrigin(0.5, 0).setDepth(2);
    this.add.circle(poleX + 1, poleTop, 3, 0xffd800).setDepth(2);
    this.add.image(level.flag.x + 4, poleTop + 8, 'items', 'flag').setOrigin(0.5, 0.5).setDepth(2);
  }

  spawnCoin(x, y) {
    const coin = this.physics.add.sprite(x, y, 'items', 'coin-0');
    coin.setDepth(4);
    coin.body.setAllowGravity(false);
    coin.body.setSize(10, 12);
    coin.body.setOffset(3, 2);
    coin.play('coin-spin');
    coin.anims.timeScale = 0.8 + Math.random() * 0.4;
    this.coins.add(coin);
    return coin;
  }

  setupInput() {
    this.cursors = this.input.keyboard.createCursorKeys();
    this.wasd = this.input.keyboard.addKeys('W,A,S,D,M,R');

    this.input.keyboard.on(Phaser.Input.Keyboard.Events.KEY_DOWN_M, () => {
      if (!this.sfx) return;
      const muted = this.sfx.toggleMute();
      this.showToast(muted ? 'SOUND OFF' : 'SOUND ON');
    });

    this.input.keyboard.on(Phaser.Input.Keyboard.Events.KEY_DOWN_R, () => {
      this.scene.restart();
    });

    const startHandler = () => {
      if (!this.started && !this.finished) this.startGame();
    };
    this.input.keyboard.on(Phaser.Input.Keyboard.Events.KEY_DOWN_SPACE, startHandler);
    this.input.keyboard.on(Phaser.Input.Keyboard.Events.KEY_DOWN_ENTER, startHandler);
    this.input.on(Phaser.Input.Events.POINTER_DOWN, () => {
      if (!this.started && !this.finished) this.startGame();
      else if (this.finished) this.scene.restart();
    });

    this.touch = { left: false, right: false, jump: false };
    if (this.sys.game.device.input.touch) {
      this.buildTouchControls();
    }
  }

  buildTouchControls() {
    const { width, height } = this.scale;
    const makeBtn = (x, y, w, h, label, key) => {
      const bg = this.add.rectangle(x, y, w, h, 0x000000, 0.25).setStrokeStyle(1, 0xffffff, 0.4).setScrollFactor(0).setDepth(90);
      const txt = this.add.bitmapText(x, y - 4, 'pixel', label, 8).setOrigin(0.5).setScrollFactor(0).setDepth(91);
      bg.setInteractive();
      const set = (v) => { this.touch[key] = v; bg.setFillStyle(0xffffff, v ? 0.35 : 0.25); };
      bg.on(Phaser.Input.Events.GAMEOBJECT_POINTER_DOWN, () => set(true));
      bg.on(Phaser.Input.Events.GAMEOBJECT_POINTER_UP, () => set(false));
      bg.on(Phaser.Input.Events.GAMEOBJECT_POINTER_OUT, () => set(false));
      return [bg, txt];
    };
    makeBtn(34, height - 32, 44, 44, '<', 'left');
    makeBtn(86, height - 32, 44, 44, '>', 'right');
    makeBtn(width - 40, height - 36, 56, 48, 'JUMP', 'jump');
  }

  showStartScreen() {
    const { width, height } = this.scale;
    this.startOverlay = this.add.container(0, 0).setDepth(200).setScrollFactor(0);
    const panel = this.add.rectangle(width / 2, height / 2 - 10, 280, 110, 0x000000, 0.72).setStrokeStyle(2, 0xffffff, 0.8);
    const title = this.add.bitmapText(width / 2, height / 2 - 48, 'pixel', 'PIXEL CAT', 16).setOrigin(0.5);
    const sub = this.add.bitmapText(width / 2, height / 2 - 20, 'pixel', 'WORLD 1-1', 8).setOrigin(0.5);
    const prompt = this.add.bitmapText(width / 2, height / 2 + 18, 'pixel', 'PRESS SPACE OR TAP', 8).setOrigin(0.5);
    this.tweens.add({ targets: prompt, alpha: 0.2, duration: 500, yoyo: true, repeat: -1 });
    this.startOverlay.add([panel, title, sub, prompt]);
  }

  startGame() {
    this.started = true;
    this.startOverlay?.destroy();
    this.timerEvent.paused = false;
    if (this.sfx.ctx) {
      if (this.sfx.ctx.state === 'suspended') this.sfx.ctx.resume();
      if (this.sound.locked) {
        this.sound.once(Phaser.Sound.Events.UNLOCKED, () => this.sfx.startMusic());
      } else {
        this.sfx.startMusic();
      }
    }
  }

  buildHud() {
    const { width } = this.scale;
    this.hud = this.add.container(0, 0).setScrollFactor(0).setDepth(100);
    const shadow = (x, y, text, size = 8) => {
      const s = this.add.bitmapText(x + 1, y + 1, 'pixel', text, size).setTint(0x000000, 0x000000, 0x000000, 0x000000);
      const t = this.add.bitmapText(x, y, 'pixel', text, size);
      this.hud.add([s, t]);
      return t;
    };

    this.scoreText = shadow(12, 10, 'SCORE 000000');
    this.coinText = shadow(130, 10, 'x00');
    const coinIcon = this.add.image(122, 14, 'items', 'coin-0').setScrollFactor(0).setDepth(101);
    this.hud.add(coinIcon);
    this.worldText = shadow(212, 10, 'WORLD 1-1');
    this.livesText = shadow(310, 10, 'LIVES x3');
    this.timeText = shadow(width - 72, 10, 'TIME 300');
  }

  refreshHud() {
    this.scoreText.setText(`SCORE ${String(this.score).padStart(6, '0')}`);
    this.coinText.setText(`x${String(this.coinCount).padStart(2, '0')}`);
    this.livesText.setText(`LIVES x${this.lives}`);
    this.timeText.setText(`TIME ${String(this.timeLeft).padStart(3, '0')}`);
  }

  addScore(points, x, y) {
    this.score += points;
    this.refreshHud();
    if (x !== undefined && y !== undefined) {
      const pop = this.add.bitmapText(x, y - 10, 'pixel', `${points}`, 8).setDepth(50);
      this.tweens.add({
        targets: pop,
        y: pop.y - 22,
        alpha: 0,
        duration: 650,
        onComplete: () => pop.destroy(),
      });
    }
  }

  addCoin() {
    this.coinCount++;
    if (this.coinCount >= 100) {
      this.coinCount -= 100;
      this.lives++;
      this.sfx.play('oneUp');
      this.showToast('1UP!');
    }
    this.refreshHud();
  }

  showToast(text) {
    const { width } = this.scale;
    const toast = this.add.bitmapText(width / 2, 56, 'pixel', text, 8).setOrigin(0.5).setScrollFactor(0).setDepth(150);
    this.tweens.add({
      targets: toast,
      y: 44,
      alpha: 0,
      delay: 500,
      duration: 500,
      onComplete: () => toast.destroy(),
    });
  }

  onPlayerTileCollide(player, tile) {
    if (this.transitioning || !tile) return;
    if (tile.faceBottom && player.body.velocity.y <= 20) {
      this.bumpCooldowns ??= new Map();
      const key = `${tile.x},${tile.y}`;
      const last = this.bumpCooldowns.get(key) || 0;
      if (this.time.now - last > 180) {
        this.bumpCooldowns.set(key, this.time.now);
        this.bumpBlock(tile);
      }
    }
  }

  bumpBlock(tile) {
    const meta = this.blockMeta.get(`${tile.x},${tile.y}`);
    const wx = tile.getCenterX();
    const wy = tile.getCenterY();

    if (meta && meta.type === 'qblock') {
      this.groundLayer.putTileAt(TILE_INDEX.used, tile.x, tile.y);
      if (meta.reward === 'mushroom') {
        this.spawnMushroom(wx, tile.pixelY);
      } else {
        const coin = this.spawnCoin(wx, wy - 8);
        this.addScore(200, wx, wy - 12);
        this.addCoin();
        this.sfx.play('coin');
        coin.body.setAllowGravity(true);
        coin.setVelocityY(-280);
        this.tweens.add({
          targets: coin,
          alpha: 0,
          delay: 350,
          duration: 200,
          onComplete: () => coin.destroy(),
        });
      }
    } else if (meta && meta.type === 'brick') {
      if (this.player.isBig && meta.breakable) {
        this.groundLayer.removeTileAt(tile.x, tile.y);
        this.addScore(50, wx, wy);
        this.sfx.play('break');
        this.cameras.main.shake(90, 0.004);
        for (let i = 0; i < 4; i++) {
          const frag = this.add.image(wx + (i % 2 ? 4 : -4), wy + (i < 2 ? -4 : 4), 'fx', 'spark').setTint(0xb53120).setDepth(20);
          this.physics.add.existing(frag);
          frag.body.setVelocity(i % 2 ? 90 : -90, i < 2 ? -240 : -140);
          frag.body.setAngularVelocity(i % 2 ? 400 : -400);
          this.tweens.add({ targets: frag, alpha: 0, delay: 400, duration: 300, onComplete: () => frag.destroy() });
        }
      } else {
        this.sfx.play('bump');
        this.cameras.main.shake(50, 0.002);
      }
    } else {
      this.sfx.play('bump');
    }
  }

  spawnMushroom(x, topY) {
    const shroom = new Mushroom(this, x, topY + 4);
    this.items.add(shroom);
    shroom.body.enable = false;
    shroom.setDepth(2);
    this.sfx.play('sprout');
    this.tweens.add({
      targets: shroom,
      y: topY - 14,
      duration: 600,
      ease: 'Sine.easeOut',
      onComplete: () => {
        shroom.setDepth(5);
        shroom.body.enable = true;
        shroom.setVelocityX(55);
      },
    });
  }

  onPlayerEnemy(player, enemy) {
    if (player.dead || this.transitioning || !enemy.active || !enemy.body?.enable) return;

    const stomping = player.body.velocity.y > 30 && player.body.bottom <= enemy.body.top + 9;

    if (enemy instanceof Goomba) {
      if (stomping && enemy.stomp()) {
        player.bounce(this.cursors.space.isDown ? 290 : 200);
        this.addScore(100, enemy.x, enemy.y - 16);
        this.sfx.play('stomp');
      } else {
        this.hurtPlayer();
      }
    } else if (enemy instanceof Koopa) {
      if (stomping) {
        const result = enemy.stomp(player.x);
        if (result === 'shell') {
          player.bounce(200);
          this.addScore(100, enemy.x, enemy.y - 20);
          this.sfx.play('stomp');
        } else if (result === 'kick') {
          player.bounce(230);
          this.shellCombo = 0;
          this.sfx.play('kick');
        } else if (result === 'stop') {
          player.bounce(220);
          this.sfx.play('stomp');
        }
      } else if (enemy.state === 'shell') {
        enemy.kick(player.x < enemy.x ? 1 : -1);
        this.shellCombo = 0;
        this.sfx.play('kick');
      } else {
        this.hurtPlayer();
      }
    }
  }

  onEnemyCollide(a, b) {
    if (a instanceof Koopa && a.state === 'sliding' && b instanceof Koopa && b.state !== 'sliding') {
      this.killEnemyByShell(b);
      return;
    }
    if (b instanceof Koopa && b.state === 'sliding' && a instanceof Koopa && a.state !== 'sliding') {
      this.killEnemyByShell(a);
      return;
    }
    if (a instanceof Koopa && a.state === 'sliding' && b instanceof Goomba) {
      this.killEnemyByShell(b);
      return;
    }
    if (b instanceof Koopa && b.state === 'sliding' && a instanceof Goomba) {
      this.killEnemyByShell(a);
      return;
    }
    a.turnAround?.();
    b.turnAround?.();
  }

  killEnemyByShell(enemy) {
    if (!enemy.active || enemy.state === 'squashed' || enemy.state === 'dead') return;
    if (enemy instanceof Goomba) enemy.stomp();
    else enemy.die();
    this.shellCombo = Math.min(this.shellCombo + 1, 5);
    const pts = 100 * Math.pow(2, this.shellCombo);
    this.addScore(pts, enemy.x, enemy.y - 12);
    this.sfx.play('kick');
  }

  onPlayerCoin(player, coin) {
    if (this.transitioning) return;
    coin.body.enable = false;
    this.addCoin();
    this.addScore(100, coin.x, coin.y);
    this.sfx.play('coin');
    this.tweens.add({
      targets: coin,
      y: coin.y - 24,
      alpha: 0,
      duration: 220,
      onComplete: () => coin.destroy(),
    });
  }

  onPlayerItem(player, item) {
    if (this.transitioning || !item.active) return;
    if (item instanceof Mushroom) {
      item.destroy();
      player.grow();
      this.addScore(1000, player.x, player.y - 34);
      this.sfx.play('powerup');
      this.cameras.main.flash(120, 255, 255, 200);
    }
  }

  hurtPlayer() {
    const player = this.player;
    if (this.time.now < player.invulnerableUntil || player.dead || this.transitioning) return;
    const survived = player.shrink(this.time.now);
    if (survived) {
      this.sfx.play('shrink');
      this.cameras.main.shake(150, 0.006);
    } else {
      this.loseLife();
    }
  }

  loseLife() {
    if (this.transitioning) return;
    this.transitioning = true;
    this.lives--;
    this.sfx.stopMusic();
    this.sfx.play('die');
    this.player.die();
    this.cameras.main.shake(200, 0.01);
    this.time.delayedCall(2200, () => {
      if (this.lives > 0) {
        this.scene.restart();
      } else {
        this.showGameOver();
      }
    });
  }

  showGameOver() {
    this.finished = true;
    const { width, height } = this.scale;
    const panel = this.add.rectangle(width / 2, height / 2, 240, 80, 0x000000, 0.85).setScrollFactor(0).setDepth(200);
    const label = this.add.bitmapText(width / 2, height / 2 - 16, 'pixel', 'GAME OVER', 16).setOrigin(0.5).setScrollFactor(0).setDepth(201);
    const hint = this.add.bitmapText(width / 2, height / 2 + 18, 'pixel', 'TAP OR PRESS R', 8).setOrigin(0.5).setScrollFactor(0).setDepth(201);
    this.add.container(0, 0, [panel, label, hint]);
  }

  onFlagpole() {
    if (this.transitioning || !this.started) return;
    this.transitioning = true;
    this.sfx.stopMusic();
    this.sfx.play('flag');
    this.addScore(this.timeLeft * 10);

    const player = this.player;
    player.setVelocity(0, 0);
    player.setAcceleration(0, 0);
    player.body.enable = false;

    const poleBottom = this.level.flag.y;
    this.tweens.chain({
      targets: player,
      tweens: [
        { x: this.level.flag.x - 8, duration: 200 },
        { y: poleBottom, duration: 900, ease: 'Linear' },
        { x: this.level.castle.x + 24, duration: 1400, ease: 'Linear' },
      ],
      onComplete: () => {
        player.setVisible(false);
        this.cameras.main.fadeOut(700, 0, 0, 0);
        this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
          this.cameras.main.fadeIn(500);
          const { width, height } = this.scale;
          this.add.rectangle(width / 2, height / 2, 270, 90, 0x000000, 0.82).setScrollFactor(0).setDepth(200);
          this.add.bitmapText(width / 2, height / 2 - 24, 'pixel', 'COURSE CLEAR!', 16).setOrigin(0.5).setScrollFactor(0).setDepth(201);
          this.add.bitmapText(width / 2, height / 2 + 8, 'pixel', `SCORE ${this.score}`, 8).setOrigin(0.5).setScrollFactor(0).setDepth(201);
          const hint = this.add.bitmapText(width / 2, height / 2 + 28, 'pixel', 'TAP TO PLAY AGAIN', 8).setOrigin(0.5).setScrollFactor(0).setDepth(201);
          this.tweens.add({ targets: hint, alpha: 0.2, duration: 500, yoyo: true, repeat: -1 });
          this.finished = true;
        });
      },
    });
  }

  update(time, delta) {
    if (!this.started) return;

    if (!this.transitioning) {
      if (this.touch.left || this.touch.right || this.touch.jump) {
        if (this.touch.left) {
          this.player.facing = -1;
          this.player.setAccelerationX(-950);
          this.player.setFlipX(true);
        } else if (this.touch.right) {
          this.player.facing = 1;
          this.player.setAccelerationX(950);
          this.player.setFlipX(false);
        } else {
          this.player.setAccelerationX(0);
        }
        if (this.touch.jump && (this.player.body.blocked.down || this.player.body.touching.down)) {
          this.player.setVelocityY(-355);
          this.sfx.play('jump');
        }
        this.player.updateAnimation();
      } else {
        this.player.updateControls(this.cursors, this.wasd, time);
      }

      const camLeft = this.cameras.main.scrollX + 8;
      if (this.player.x < camLeft && !this.player.dead) {
        this.player.x = camLeft;
      }

      if (this.player.y > this.level.height + 24 && !this.player.dead) {
        this.loseLife();
      }
    }

    for (const enemy of this.enemies.getChildren()) {
      if (enemy.active && enemy.body?.enable && Math.abs(enemy.x - this.player.x) < 520) {
        enemy.updateEnemy(time, delta, this.groundLayer);
        if (enemy.y > this.level.height + 48) enemy.destroy();
      }
    }

    for (const item of this.items.getChildren()) {
      if (item.active && item.body?.enable) item.updateItem();
    }
  }
}
