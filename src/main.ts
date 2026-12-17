import Phaser from "phaser";
import "@fontsource/press-start-2p/latin-400.css";
import "@fontsource/pixelify-sans/500.css";
import Story from "./Scenes";
Promise.all([
  document.fonts.load('500 16px "Pixelify Sans"', "История Our"),
  document.fonts.load('28px "Press Start 2P"'),
]).then(() => {
  new Phaser.Game({
    type: Phaser.CANVAS,
    width: 512,
    height: 288,
    parent: "",
    pixelArt: true,
    scale: { mode: Phaser.Scale.NONE, autoCenter: Phaser.Scale.NO_CENTER },
    scene: Story,
    banner: false,
    input: { mouse: false, touch: false, keyboard: false },
    audio: { noAudio: true },
    callbacks: {
      postBoot(game) {
        document.querySelector("main")!.append(game.canvas);
        game.canvas.removeAttribute("style");
      },
    },
  });
});
