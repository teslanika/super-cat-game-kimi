import Phaser from 'phaser';

const RUN_SPEED = 145;
const ACCEL = 950;
const JUMP_SPEED = 355;

export class Player extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'hero', 'small-idle');
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setOrigin(0.5, 1);
    this.setDepth(10);
    this.setBodySize(12, 22, false);
    this.setOffset(2, 2);
    this.setCollideWorldBounds(true);
    this.setMaxVelocity(RUN_SPEED, 600);
    this.setDragX(ACCEL);

    this.isBig = false;
    this.facing = 1;
    this.dead = false;
    this.crouching = false;
    this.invulnerableUntil = 0;
    this.coyoteUntil = 0;
    this.jumpBufferUntil = 0;
    this.jumpCutApplied = true;
  }

  updateControls(cursors, wasd, time) {
    if (this.dead || !this.body.enable) return;

    const jumpDown = cursors.space.isDown || cursors.up.isDown || wasd.W.isDown;
    const jumpJustDown =
      Phaser.Input.Keyboard.JustDown(cursors.space) ||
      Phaser.Input.Keyboard.JustDown(cursors.up) ||
      Phaser.Input.Keyboard.JustDown(wasd.W);
    const jumpJustUp =
      Phaser.Input.Keyboard.JustUp(cursors.space) ||
      Phaser.Input.Keyboard.JustUp(cursors.up) ||
      Phaser.Input.Keyboard.JustUp(wasd.W);

    if (jumpJustDown) {
      this.jumpBufferUntil = time + 120;
    }

    const onGround = this.body.blocked.down || this.body.touching.down;
    if (onGround) {
      this.coyoteUntil = time + 100;
    }

    const left = cursors.left.isDown || wasd.A.isDown;
    const right = cursors.right.isDown || wasd.D.isDown;
    const down = cursors.down.isDown || wasd.S.isDown;

    this.crouching = this.isBig && down && onGround;

    let dir = 0;
    if (!this.crouching) {
      if (left) dir = -1;
      else if (right) dir = 1;
    }

    if (dir !== 0) {
      this.facing = dir;
      this.setAccelerationX(dir * ACCEL);
      this.setFlipX(dir < 0);
    } else {
      this.setAccelerationX(0);
    }

    if (time <= this.jumpBufferUntil && time <= this.coyoteUntil) {
      this.setVelocityY(-JUMP_SPEED);
      this.coyoteUntil = 0;
      this.jumpBufferUntil = 0;
      this.jumpCutApplied = false;
      this.scene.sfx.play('jump');
    }

    if (!jumpDown && !this.jumpCutApplied && this.body.velocity.y < -120) {
      this.setVelocityY(-120);
      this.jumpCutApplied = true;
    }

    this.updateAnimation();
  }

  updateAnimation() {
    const onGround = this.body.blocked.down || this.body.touching.down;
    const moving = Math.abs(this.body.velocity.x) > 12;

    if (!onGround) {
      this.anims.stop();
      this.setFrame(this.isBig ? 'big-jump' : 'small-jump');
    } else if (this.crouching) {
      this.anims.stop();
      this.setFrame('big-crouch');
    } else if (moving) {
      const anim = this.isBig ? 'big-walk' : 'small-walk';
      this.anims.timeScale = Phaser.Math.Clamp(Math.abs(this.body.velocity.x) / 70, 0.6, 2.2);
      this.play(anim, true);
    } else {
      this.anims.stop();
      this.setFrame(this.isBig ? 'big-idle' : 'small-idle');
    }
  }

  grow() {
    if (this.isBig || this.dead) return;
    this.isBig = true;
    this.crouching = false;
    this.anims.stop();
    this.setFrame('big-idle');
    this.setBodySize(12, 30, false);
    this.setOffset(2, 2);
  }

  shrink(time) {
    if (!this.isBig) {
      this.die();
      return false;
    }
    this.isBig = false;
    this.crouching = false;
    this.anims.stop();
    this.setFrame('small-idle');
    this.setBodySize(12, 22, false);
    this.setOffset(2, 2);
    this.invulnerableUntil = time + 2000;
    this.scene.tweens.add({
      targets: this,
      alpha: 0.25,
      duration: 100,
      yoyo: true,
      repeat: 9,
      onComplete: () => this.setAlpha(1),
    });
    return true;
  }

  bounce(strength = 220) {
    this.setVelocityY(-strength);
    this.jumpCutApplied = false;
  }

  die() {
    if (this.dead) return;
    this.dead = true;
    this.anims.stop();
    this.setFrame('small-dead');
    this.setCollideWorldBounds(false);
    this.setAcceleration(0, 0);
    this.setVelocity(0, -330);
  }
}

export class Goomba extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'enemies', 'goomba-0');
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setOrigin(0.5, 1);
    this.setDepth(6);
    this.setBodySize(14, 12, false);
    this.setOffset(1, 4);
    this.setVelocityX(-42);
    this.setMaxVelocity(200, 500);
    this.state = 'walk';
    this.walkFrame = 0;
    this.frameTimer = 0;
  }

  updateEnemy(time, delta, layer) {
    if (this.state === 'squashed') return;

    this.frameTimer += delta;
    if (this.frameTimer > 220) {
      this.frameTimer = 0;
      this.walkFrame = 1 - this.walkFrame;
      this.setFrame(this.walkFrame ? 'goomba-1' : 'goomba-0');
    }

    if (this.body.blocked.left) this.setVelocityX(42);
    else if (this.body.blocked.right) this.setVelocityX(-42);

    if (this.body.blocked.down && layer && !hasGroundAhead(layer, this.x, this.y, Math.sign(this.body.velocity.x) || -1)) {
      this.setVelocityX(-this.body.velocity.x);
    }
  }

  turnAround() {
    if (this.state === 'walk') {
      this.setVelocityX(-this.body.velocity.x || -42);
    }
  }

  stomp() {
    if (this.state !== 'walk') return false;
    this.state = 'squashed';
    this.anims.stop();
    this.setVelocity(0, 0);
    this.body.enable = false;
    this.setFrame('goomba-flat');
    this.scene.time.delayedCall(450, () => {
      this.scene.tweens.add({
        targets: this,
        alpha: 0,
        y: this.y + 6,
        duration: 250,
        onComplete: () => this.destroy(),
      });
    });
    return true;
  }
}

export class Koopa extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'enemies', 'koopa-0');
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setOrigin(0.5, 1);
    this.setDepth(6);
    this.setBodySize(13, 21, false);
    this.setOffset(1, 3);
    this.setVelocityX(-36);
    this.setMaxVelocity(260, 500);
    this.state = 'walk';
    this.walkFrame = 0;
    this.frameTimer = 0;
  }

  updateEnemy(time, delta, layer) {
    if (this.state === 'dead') return;

    this.frameTimer += delta;
    const interval = this.state === 'sliding' ? 70 : 240;
    if (this.frameTimer > interval) {
      this.frameTimer = 0;
      this.walkFrame = 1 - this.walkFrame;
      if (this.state === 'walk') this.setFrame(this.walkFrame ? 'koopa-1' : 'koopa-0');
      else this.setFrame(this.walkFrame ? 'shell-1' : 'shell-0');
    }

    if (this.state === 'walk') {
      if (this.body.blocked.left) this.setVelocityX(36);
      else if (this.body.blocked.right) this.setVelocityX(-36);
      if (this.body.blocked.down && layer && !hasGroundAhead(layer, this.x, this.y, Math.sign(this.body.velocity.x) || -1)) {
        this.setVelocityX(-this.body.velocity.x);
      }
    } else if (this.state === 'sliding') {
      if (this.body.blocked.left) this.setVelocityX(190);
      else if (this.body.blocked.right) this.setVelocityX(-190);
    }
  }

  stomp(playerX) {
    if (this.state === 'walk') {
      this.state = 'shell';
      this.anims.stop();
      this.setVelocityX(0);
      this.setFrame('shell-0');
      this.setBodySize(14, 11, false);
      this.setOffset(1, 5);
      return 'shell';
    }
    if (this.state === 'shell') {
      this.kick(playerX < this.x ? 1 : -1);
      return 'kick';
    }
    if (this.state === 'sliding') {
      this.state = 'shell';
      this.setVelocityX(0);
      return 'stop';
    }
    return null;
  }

  kick(dir) {
    if (this.state !== 'shell') return;
    this.state = 'sliding';
    this.setVelocityX(dir * 190);
  }

  die() {
    if (this.state === 'dead') return;
    this.state = 'dead';
    this.body.enable = false;
    this.setVelocity(0, -220);
    this.setAngularVelocity(0);
    this.setFlipY(true);
    this.scene.time.delayedCall(1200, () => this.destroy());
  }

  turnAround() {
    if (this.state === 'walk') this.setVelocityX(-this.body.velocity.x || -36);
    else if (this.state === 'sliding') this.setVelocityX(-this.body.velocity.x || 190);
  }
}

export class Mushroom extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'items', 'mushroom');
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setOrigin(0.5, 1);
    this.setDepth(5);
    this.setBodySize(14, 14, false);
    this.setOffset(1, 2);
    this.setVelocityX(55);
    this.setMaxVelocity(100, 500);
  }

  updateItem() {
    if (this.body.blocked.left) this.setVelocityX(55);
    else if (this.body.blocked.right) this.setVelocityX(-55);
  }
}

export function hasGroundAhead(layer, x, y, dir) {
  const aheadX = x + dir * 14;
  const belowY = y + 6;
  const tile = layer.getTileAtWorldXY(aheadX, belowY, false);
  if (tile && tile.collides) return true;
  // Also check one more tile down in case the entity is slightly above ground
  const lower = layer.getTileAtWorldXY(aheadX, belowY + 8, false);
  return Boolean(lower && lower.collides);
}
