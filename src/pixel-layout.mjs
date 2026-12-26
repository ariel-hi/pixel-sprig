// SPDX-License-Identifier: 0BSD
import {stamps,palettes,markdown} from './pixel-divider.mjs';

export function editor(){
  return `<article class="px" id="pixel-sprig">
    <header>
      <p class="eyebrow">Pixel Sprig</p>
      <h1>Pixel art divider maker</h1>
      <p>Draw a tiny stamp for a GitHub README, game menu or personal site.</p>
    </header>
    <div id="px-editor" hidden>
      <section class="px-pad" aria-labelledby="px-draw">
        <div class="px-title"><h2 id="px-draw">Draw your stamp</h2><button type="button" id="px-undo" title="Undo the last drawing change" disabled>Undo</button></div>
        <div class="px-choices" role="group" aria-label="Starting shapes">${Object.keys(stamps).map(name=>`<button type="button" data-px-stamp="${name}">${name}</button>`).join('')}</div>
        <div id="px-grid" role="grid" aria-label="Stamp, seven by seven" aria-describedby="px-help"></div>
        <p class="px-hint" id="px-help">Tap a square to flip it. On a keyboard, move with the arrow keys and press Space.</p>
      </section>
      <section class="px-result" aria-labelledby="px-line">
        <div class="px-title"><h2 id="px-line">Your divider</h2><label><input type="checkbox" id="px-repeat" checked> Repeat</label></div>
        <div class="px-proof"><img alt="Divider on white" width="1128" height="88"><img alt="Divider on dark gray" width="1128" height="88"></div>
        <fieldset><legend>Color pair</legend>
          <div class="px-choices">${Object.entries(palettes).map(([name,[first,second]])=>`<label><input type="radio" name="px-ink" value="${name}" ${name==='Iris'?'checked':''}><span style="--p:${first};--q:${second}">${name}</span></label>`).join('')}</div>
        </fieldset>
        <div class="px-files">
          <a id="px-file" download="pixel-divider.svg">Download SVG</a>
          <button type="button" class="copy" id="px-copy" data-pixel-copy>Copy Markdown</button>
        </div>
        <p id="px-output"></p>
        <details id="px-games">
          <summary>PNG for games</summary>
          <label for="px-scale">Pixel scale</label>
          <select id="px-scale"><option value="1">1×</option><option value="2">2×</option><option value="4">4×</option><option value="8">8×</option></select>
          <div class="px-files">
            <a id="px-stamp" download="pixel-stamp.png" hidden></a>
            <a id="px-png" download="pixel-divider.png" hidden></a>
          </div>
          <p class="px-hint" id="px-hint" role="status"></p>
        </details>
        <details id="px-arcade">
          <summary>MakeCode Arcade brush</summary>
          <p>Turn one stamp into a drawing tool. Move with the arrows, press the <strong>A</strong> button to print, then move again to see the mark. The <strong>B</strong> button clears the drawing.</p>
          <p class="px-hint" id="px-arcade-hint" role="status"></p>
          <button type="button" class="copy" id="px-arcade-copy" data-pixel-arcade aria-describedby="px-arcade-hint">Copy Arcade code</button>
          <p>Start a new project in <a href="https://arcade.makecode.com/" target="_blank" rel="noopener noreferrer">MakeCode Arcade (new tab)</a>. Switch to JavaScript and replace the starter code. The link leaves your drawing here. Pasting shares the code with MakeCode.</p>
          <details id="px-source"><summary>See the code</summary><pre tabindex="0" aria-label="MakeCode Arcade code"><code id="px-program"></code></pre></details>
        </details>
        <p class="px-instructions">For Markdown, save <strong>pixel-divider.svg</strong> next to <strong>README.md</strong>. Paste this line between two paragraphs, with a blank line on each side.</p>
        <code id="px-markdown">${markdown}</code>
      </section>
    </div>
    <noscript><p>Enable JavaScript to draw on the grid and save your images.</p></noscript>
  </article>`;
}
