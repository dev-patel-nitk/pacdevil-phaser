import Phaser from "phaser";

const HIGHSCORE_KEY = "pacdevil_highscore";

export default class GameScene extends Phaser.Scene {
  private player?: Phaser.Types.Physics.Arcade.SpriteWithDynamicBody;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private score = 0;
  private highScore = 0;
  private scoreText?: Phaser.GameObjects.Text;
  private highScoreText?: Phaser.GameObjects.Text;
  private coins?: Phaser.Physics.Arcade.StaticGroup;

  constructor() {
    super({ key: "GameScene" });
  }

  create() {
    const map = this.make.tilemap({ key: "map" });
    const tileset = map.addTilesetImage("tileset", "tiles");

    const groundLayer = map.createLayer("Ground", tileset!, 0, 0);
    const wallsLayer = map.createLayer("Walls", tileset!, 0, 0);

    // Set collision for tile index 1 (we'll use tile id 1 for walls in the provided map)
    wallsLayer.setCollisionBetween(1, 1);

    // spawn point from object layer 'Objects' with name 'player' if present
    let spawnX = 64;
    let spawnY = 64;
    const spawnObj = map.getObjectLayer("Objects")?.objects.find(o => o.name === "player");
    if (spawnObj) {
      spawnX = spawnObj.x ?? spawnX;
      spawnY = spawnObj.y ?? spawnY;
    }

    this.player = this.physics.add.sprite(spawnX, spawnY, "player", 0);
    this.player.setCollideWorldBounds(true);
    this.player.setSize(16, 30).setOffset(8, 18);

    this.physics.add.collider(this.player, wallsLayer);

    // animations
    this.anims.create({
      key: "walk-down",
      frames: this.anims.generateFrameNumbers("player", { start: 0, end: 3 }),
      frameRate: 10,
      repeat: -1
    });
    this.anims.create({
      key: "walk-left",
      frames: this.anims.generateFrameNumbers("player", { start: 4, end: 7 }),
      frameRate: 10,
      repeat: -1
    });
    this.anims.create({
      key: "walk-right",
      frames: this.anims.generateFrameNumbers("player", { start: 8, end: 11 }),
      frameRate: 10,
      repeat: -1
    });
    this.anims.create({
      key: "walk-up",
      frames: this.anims.generateFrameNumbers("player", { start: 12, end: 15 }),
      frameRate: 10,
      repeat: -1
    });

    // coins
    const coinObjects = map.getObjectLayer("Coins")?.objects;
    this.coins = this.physics.add.staticGroup();

    if (coinObjects && coinObjects.length > 0) {
      coinObjects.forEach(obj => {
        const coin = this.coins!.create((obj.x ?? 0), (obj.y ?? 0) - 8, "coin", 0);
        coin.setOrigin(0.5, 1);
        coin.body.width = 16;
        coin.body.height = 16;
      });
    } else {
      // fallback random coins
      const worldWidth = map.widthInPixels;
      const worldHeight = map.heightInPixels;
      for (let i = 0; i < 8; i++) {
        const x = Phaser.Math.Between(32, worldWidth - 32);
        const y = Phaser.Math.Between(32, worldHeight - 32);
        this.coins.create(x, y, "coin", 0).setOrigin(0.5, 0.5);
      }
    }

    // coin animation
    this.anims.create({
      key: "spin",
      frames: this.anims.generateFrameNumbers("coin", { start: 0, end: 5 }),
      frameRate: 10,
      repeat: -1
    });
    this.coins.children.each((c) => {
      const s = c as Phaser.GameObjects.Sprite;
      s.play("spin");
    });

    this.physics.add.overlap(this.player, this.coins, this.collectCoin, undefined, this);

    this.cameras.main.setBounds(0, 0, map.widthInPixels, map.heightInPixels);
    this.cameras.main.startFollow(this.player, true, 0.09, 0.09);

    this.score = 0;
    this.highScore = parseInt(localStorage.getItem(HIGHSCORE_KEY) ?? "0", 10);

    this.scoreText = this.add.text(16, 16, `Score: ${this.score}`, {
      font: "18px monospace",
      padding: { x: 10, y: 6 },
      backgroundColor: "#000000aa"
    }).setScrollFactor(0);

    this.highScoreText = this.add.text(16, 40, `High Score: ${this.highScore}`, {
      font: "18px monospace",
      padding: { x: 10, y: 6 },
      backgroundColor: "#000000aa"
    }).setScrollFactor(0);

    this.cursors = this.input.keyboard.createCursorKeys();
    this.physics.world.setBounds(0, 0, map.widthInPixels, map.heightInPixels);
  }

  update() {
    if (!this.player || !this.cursors) return;

    const speed = 140;
    const prevVelocity = this.player.body.velocity.clone();

    this.player.body.setVelocity(0);

    if (this.cursors.left?.isDown) {
      this.player.body.setVelocityX(-speed);
    } else if (this.cursors.right?.isDown) {
      this.player.body.setVelocityX(speed);
    }

    if (this.cursors.up?.isDown) {
      this.player.body.setVelocityY(-speed);
    } else if (this.cursors.down?.isDown) {
      this.player.body.setVelocityY(speed);
    }

    this.player.body.velocity.normalize().scale(speed);

    if (this.cursors.left?.isDown) {
      this.player.anims.play("walk-left", true);
    } else if (this.cursors.right?.isDown) {
      this.player.anims.play("walk-right", true);
    } else if (this.cursors.up?.isDown) {
      this.player.anims.play("walk-up", true);
    } else if (this.cursors.down?.isDown) {
      this.player.anims.play("walk-down", true);
    } else {
      this.player.anims.stop();
      if (prevVelocity.x < 0) this.player.setFrame(4);
      else if (prevVelocity.x > 0) this.player.setFrame(8);
      else if (prevVelocity.y < 0) this.player.setFrame(12);
      else if (prevVelocity.y > 0) this.player.setFrame(0);
    }
  }

  private collectCoin(playerObj: Phaser.GameObjects.GameObject, coinObj: Phaser.GameObjects.GameObject) {
    const coin = coinObj as Phaser.GameObjects.Sprite;
    coin.destroy();
    this.score += 10;
    if (this.scoreText) this.scoreText.setText(`Score: ${this.score}`);
    if (this.score > this.highScore) {
      this.highScore = this.score;
      localStorage.setItem(HIGHSCORE_KEY, String(this.highScore));
      if (this.highScoreText) this.highScoreText.setText(`High Score: ${this.highScore}`);
    }
  }
}
