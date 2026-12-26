# Pixel Sprig

Draw a tiny stamp on a 7×7 grid and turn it into a transparent SVG divider. This sprout is the editor’s default output.

![](./pixel-divider.svg)

[Open the pixel editor](https://ariel-hi.github.io/pixel-sprig/editor.html) · [Try the life counter](https://ariel-hi.github.io/pixel-sprig/) · [Draw on CopySprig](https://copysprig.com/pixel-divider/) · [Download the offline editor](https://github.com/ariel-hi/pixel-sprig/releases/download/v1.2.0/pixel-sprig.html)

I’m Ariel from CopySprig. The same seven-by-seven grid can give you a row of purple sprouts or a single teal heart. Try the two settings below to compare them on light and dark backgrounds.

![Two Pixel Sprig editor views show the same seven-by-seven grid size. One divider repeats a purple sprout three times. The other centers one teal heart.](./pixel-sprig.jpg)

## Paste a divider straight into a GitHub README

[Browse all 24 dividers](lines/README.md) · [Edit this teal cat on CopySprig](https://copysprig.com/pixel-divider/#line=cat-sea-one)

![](lines/cat-sea-one.svg)

```md
![](https://raw.githubusercontent.com/ariel-hi/pixel-sprig/f1ac3d362dde3672925d543687afa277958cd9a8/lines/cat-sea-one.svg)
```

Leave a blank line on each side. This version uses a public SVG hosted by GitHub. If you prefer to keep the image with your project, [save a local copy](#add-a-line-to-your-readme).

## Give three robots a second eye

I used one 7×7 stamp to draw three winking robots. Can you give each one a second eye by erasing a single square?

[![Three orange robots with one open eye each, separated by green sparks. Open the drawing in CopySprig.](./three-robots.svg)](https://copysprig.com/pixel-divider/#stamp=citrus-three-081c3e3a7f5d14)

[Try the puzzle on CopySprig](https://copysprig.com/pixel-divider/#stamp=citrus-three-081c3e3a7f5d14). Click a square or use the arrow keys and Space. To pass it on, change one pixel, choose **Copy edit link** under the grid and send the link to a friend. They get their own copy.

<details>
<summary>Show the answer</summary>

Erase the third square from the left in row four. The same seven rows draw all three robots, so a single change opens the three missing eyes. [Check the finished drawing](https://copysprig.com/pixel-divider/#stamp=citrus-three-081c3e2a7f5d14).

</details>

## Plant six sprouts in a ring

In [MakeCode Arcade](https://arcade.makecode.com/), choose **Import**, then **Import URL**. Paste `https://github.com/ariel-hi/pixel-sprig` and start the simulator.

Move the white sprout with the arrows in MakeCode Arcade. Press **A**, then move again to reveal a purple sprout. Can you close a ring of six without overlapping any leaves? Press **B** to clear the garden.

[Read the 22-line starter](./garden.md) · [Draw a different brush](https://ariel-hi.github.io/pixel-sprig/editor.html#px-arcade)

1. In Pixel Sprig, choose **Cat** or draw a new shape. Open **MakeCode Arcade brush** and use **Copy Arcade code**.
2. Create a new project at [MakeCode Arcade](https://arcade.makecode.com/). Choose **JavaScript** and replace the starter text with your copy.
3. Move and stamp again. The tiny drawing inside the first pair of backticks controls both the colored mark and the white cursor. Dots leave the pixels beneath them visible.

Pixel Sprig generates the program locally. MakeCode receives it when you paste it there. It uses one color from the default Arcade palette, independent of PNG scale and Repeat.

## Add a line to your README

1. Pick a starting shape or a blank grid. Click squares to flip them. With a keyboard, use the arrow keys and Space. Undo restores the previous drawing.
2. Choose a pair of colors and compare the two previews. Clear **Repeat** for a single stamp.
3. Download `pixel-divider.svg` to the folder containing `README.md`. Leave a blank line on either side of this Markdown.

```md
![](./pixel-divider.svg)
```

Commit both files. The divider is decorative, so the alt text is empty. Use regular headings for section titles. The image travels with your project, including offline copies. No remote renderer, access token, scheduled workflow or external font is needed.

## One stamp instead of three

Select **Heart** and **Sea**, clear **Repeat**, then save the file as `heart.svg`. Change the path to `![](./heart.svg)` for this result.

![](./heart.svg)

## Make a life counter and a menu divider

I used **Heart** with **Iris** and **Repeat** on for both of these images. Open **PNG for games**, choose **4×**, then save the stamp and divider. Both have transparent backgrounds.

![A purple pixel heart](./heart-stamp.png)

![](./heart-divider.png)

[Get the heart](./heart-stamp.png) · [Get the matching divider](./heart-divider.png)

| Pixel scale | Stamp | Divider |
| --- | --- | --- |
| 1× | 7 × 7 | 141 × 11 |
| 2× | 14 × 14 | 282 × 22 |
| 4× | 28 × 28 | 564 × 44 |
| 8× | 56 × 56 | 1128 × 88 |

For a smaller counter, save at 1×. Place one stamp for each life left. The stamp uses the first color in the pair. Turn off **Repeat** if you want a single heart in the middle of the divider.

### Test a transparent hit area in Phaser 4

[Try The coin you can’t click](https://ariel-hi.github.io/pixel-sprig/phaser/). I placed a coin in the notch of the heart. Click the coin once in **Rectangle** mode and again in **Visible pixels** mode. The difference comes from the hit test on the PNG above the coin.

Switch to the teal cat or try your own stamp. Keep at least three squares empty for the coins. [Read the scene code](docs/phaser/pocket.js) or serve the [example folder](docs/phaser) locally. The example includes [Phaser 4.3.0 under MIT](docs/phaser/PHASER-LICENSE.txt).

### Try a three-life counter in Canvas

[Play the demo](https://ariel-hi.github.io/pixel-sprig/). Lose one life, pause, then try a new stamp or divider from **PNG for games**. Resume with two lives left. Your images stay in your browser. **Save offline demo** gives you a single HTML file with the original hearts included.

For a short code example with separate PNG files, follow these steps.

[Download the project ZIP](https://github.com/ariel-hi/pixel-sprig/archive/refs/heads/main.zip), extract it and open [life-counter.html](./life-counter.html) in your browser. Press **Lose a life** three times, then **Play again**. I used one stamp for all three slots. The loop in `render()` fades the empty slots and the status line gives the same count in words.

To change the artwork, [draw a new stamp on CopySprig](https://copysprig.com/pixel-divider/). Save both PNGs at **4×** as `heart-stamp.png` and `heart-divider.png` beside the example, replacing the originals. Reload to see both changes. The example runs offline.

## Run it locally

Open `pixel-sprig.html` in a modern browser. It works without a connection or an install. The drawing lives in memory. Save before reloading. The editor makes the vector divider using two SVG paths and offers a plain Markdown line if clipboard access is unavailable.

To rebuild and check the included outputs, use Node.js 22 or newer from this directory.

```sh
node build.mjs
node --test tests/*.test.mjs
```

## Compare the offline and web exports

I used the same heart for the life counter and the pause menu. To reproduce both, open [the heart on CopySprig](https://copysprig.com/pixel-divider/#line=heart-iris-three) and choose **Heart**, **Iris** and **Repeat** in the [offline editor](./pixel-sprig.html). At **4×** you should get a [28 × 28 stamp](./heart-stamp.png) and a [564 × 44 divider](./heart-divider.png) in each editor. The [matching SVG](./lines/heart-iris-three.svg) stays the same at every PNG scale.

To check the files without installing packages, run this from the project directory with Node.js 22 or newer.

```sh
node tests/exports.test.mjs --live
```

The check compares the export code in both standalone files with the module the live page loads. It reads the remote code as text. For the heart, it compares the SVG text and every color and transparency value in both sample PNGs. Different browsers can compress identical pixels differently. Leave off `--live` to check just the local files without a network connection.

The offline edition uses system fonts and has no analytics. Source and sample designs are available under [0BSD](LICENSE). Credit is optional.

Maintained by Ariel from CopySprig.
