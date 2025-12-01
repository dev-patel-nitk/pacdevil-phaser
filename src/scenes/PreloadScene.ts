import Phaser from "phaser";

export default class PreloadScene extends Phaser.Scene {
  constructor() {
    super({ key: "PreloadScene" });
  }

  preload() {
    // Tilemap and tileset
    this.load.tilemapTiledJSON("map", "assets/map.json");
    this.load.image("tiles", "assets/tileset.png");

    // player spritesheet (16 frames: 4 directions x 4 frames)
    this.load.spritesheet("player", "assets/player_spritesheet.png", {
      frameWidth: 32,
      frameHeight: 48
    });

    // coin spritesheet (6 frames)
    this.load.spritesheet("coin", "assets/coin_spritesheet.png", {
      frameWidth: 16,
      frameHeight: 16
    });
  }

  create() {
    this.scene.start("GameScene");
  }
}
