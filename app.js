import {imagePalette} from './image-palette.js';
import {parseColor,rgb,hex,hsl,fromHsl,contrast,ink,harmony,blend,palettePairs,ratioLabel} from './color.js';
const $=s=>document.querySelector(s),root=$('#workspace');
const presets=[{name:'Quiet terracotta',colors:['#CF6846','#DEA578','#F1DFB8','#A8B49A','#4A6353']},{name:'After hours',colors:['#282D43','#64618B','#A8A1C6','#E7CBD1','#F4E6D8']},{name:'Coastal morning',colors:['#284B53','#6D9B9C','#B4C8BE','#E6DBC3','#DDA36D']},{name:'Something citrus',colors:['#335D47','#8B9F61','#E2C85C','#F0E0A1','#ECA268']}];
let colors=[...presets[0].colors],locks=Array(5).fill(false),history=[],future=[],tab='studio',mode='analogous',seed='#CF6846';
let saved=[];try{const data=JSON.parse(localStorage.getItem('cpc-palettes')||'[]');if(Array.isArray(data))saved=data.filter(p=>typeof p.name==='string'&&Array.isArray(p.colors)&&p.colors.length===5&&p.colors.every(c=>parseColor(c))).map(p=>({...p,colors:p.colors.map(parseColor)}));}catch{}
let timer;function toast(message){$('#toast').textContent=message;$('#toast').classList.add('visible');clearTimeout(timer);timer=setTimeout(()=>$('#toast').classList.remove('visible'),2500);}
function escape(text){return String(text).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function setColors(next){history.push([...colors]);if(history.length>60)history.shift();future=[];colors=[...next];render();}
function generate(){seed=fromHsl(Math.random()*360,30+Math.random()*50,35+Math.random()*30);const next=harmony(seed,mode);setColors(colors.map((c,i)=>locks[i]?c:next[i]));}
async function copy(text){try{await navigator.clipboard.writeText(text);toast('Copied to clipboard');}catch{toast('Clipboard unavailable. Select and copy the color value.');}}
function download(name,type,data){const url=URL.createObjectURL(new Blob([data],{type}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),500);}
function exportPalette(){const format=$('#export-format').value;if(format==='css')download('palette.css','text/css',`:root {\n${colors.map((c,i)=>`  --color-${i+1}: ${c};`).join('\n')}\n}`);if(format==='json')download('palette.json','application/json',JSON.stringify({name:'My palette',colors:colors.map(c=>({hex:c,rgb:rgb(c),hsl:hsl(c).map(Math.round)}))},null,2));if(format==='svg')download('palette.svg','image/svg+xml',`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="700">${colors.map((c,i)=>`<rect x="${i*240}" width="240" height="700" fill="${c}"/><text x="${i*240+25}" y="640" fill="${ink(c)}" font-family="sans-serif" font-size="28">${c}</text>`).join('')}</svg>`);if(format==='png'){const canvas=document.createElement('canvas');canvas.width=1500;canvas.height=900;const ctx=canvas.getContext('2d');colors.forEach((c,i)=>{ctx.fillStyle=c;ctx.fillRect(i*300,0,300,900);ctx.fillStyle=ink(c);ctx.font='28px sans-serif';ctx.fillText(c,i*300+25,840);});canvas.toBlob(blob=>{const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='palette.png';a.click();setTimeout(()=>URL.revokeObjectURL(url),500);});}toast('Palette exported');}
function savePalette(){const name=prompt('Name your palette','Untitled palette');if(!name?.trim())return;saved.unshift({name:name.trim().slice(0,80),colors:[...colors],id:Date.now()});try{localStorage.setItem('cpc-palettes',JSON.stringify(saved));toast('Saved to this browser');}catch{saved.shift();toast('Browser storage is full or unavailable');}updateCount();}
function updateCount(){$('#saved-count').textContent=saved.length;}
function title(eyebrow,heading,subtitle,actions=''){return `<div class="title-row"><div><div class="eyebrow">${eyebrow}</div><h1>${heading}</h1><p class="subtitle">${subtitle}</p></div>${actions?`<div class="actions">${actions}</div>`:''}</div>`;}
function swatch(c,i){return `<div class="swatch" style="background:${c};color:${ink(c)}"><button class="lock" data-lock="${i}" aria-label="${locks[i]?'Unlock':'Lock'} color ${i+1}" aria-pressed="${locks[i]}">${locks[i]?'●':'○'}</button><div class="swatch-values"><div class="swatch-value-row"><button class="color-copy" data-copy="${c}" aria-label="Copy ${c}" title="Copy HEX"><strong>${c}</strong></button><label class="swatch-edit" title="Change color ${i+1}"><span aria-hidden="true">✎</span><input type="color" class="swatch-color" value="${c}" data-color="${i}" aria-label="Change color ${i+1}"></label></div><button class="rgb-copy" data-copy="rgb(${rgb(c).join(', ')})" aria-label="Copy RGB for color ${i+1}" title="Copy RGB">${rgb(c).join(' · ')}</button></div></div>`;}
function studio(){root.innerHTML=title('THE PALETTE STUDIO','Good things start<br>with <em>a little color.</em>','Find a feeling. Build a palette. Make something yours.',`<button class="btn" id="save">♡ Save palette</button><select aria-label="Export format" id="export-format" class="field export-select"><option value="css">CSS</option><option value="json">JSON</option><option value="svg">SVG</option><option value="png">PNG</option></select><button class="btn primary" id="export">↓ Export</button>`)+`<div class="panel"><div class="toolbar"><label>Base color <input aria-label="Base color" type="color" id="seed" value="${seed}"></label><label>Harmony <select id="harmony"><option value="analogous">Analogous</option><option value="complementary">Complementary</option><option value="monochrome">Monochromatic</option><option value="triadic">Triadic</option><option value="split">Split complementary</option><option value="square">Square</option></select></label><button class="btn" id="undo" aria-label="Undo" ${!history.length?'disabled':''}>↶</button><button class="btn" id="redo" aria-label="Redo" ${!future.length?'disabled':''}>↷</button><span class="spacer"></span><span class="key-hint">Try pressing <kbd>space</kbd></span><button class="btn accent" id="generate">↻ Generate Colors</button></div><div class="swatches">${colors.map(swatch).join('')}</div><div class="palette-foot"><span><strong>YOUR PALETTE</strong> &nbsp; / &nbsp; 5 colors, endless possibilities</span><span>Click HEX or RGB to copy · Use ✎ to edit</span></div>${contrastStrip()}</div><div class="lower-grid"><div><div class="section-head"><h2>A little sneak peek</h2><span>YOUR COLORS, IN CONTEXT</span></div><div class="panel preview" style="background:${colors[2]};color:${ink(colors[2])}"><div class="preview-label">THE EVERYDAY COLLECTION</div><h3>Less ordinary.<br>More you.</h3><p>A fresh perspective on the things that make your day a little brighter.</p><button id="preview-copy" style="background:${colors[4]};color:${ink(colors[4])}">Copy palette →</button></div></div><div><div class="section-head"><h2>A spark of inspiration</h2><span>CURATED STARTING POINTS</span></div><div class="inspiration">${presets.map((p,i)=>`<button class="preset" data-preset="${i}"><div class="preset-colors">${p.colors.map(c=>`<i style="background:${c}"></i>`).join('')}</div><div class="preset-name">${p.name}<span>↗</span></div></button>`).join('')}</div></div></div><div class="hint-bar"><span><strong>✧ &nbsp; Color hiding in a photo?</strong> Extract a palette from an image, right here.</span><label class="btn" for="image-input">↑ Upload image</label><input class="image-upload" id="image-input" type="file" accept="image/*" aria-label="Extract palette from image"></div>`;
  $('#compare-pairs').onclick = () => {
    lastCheck = null;
    tab = 'contrast';
    render();
    const heading = root.querySelector('h1');
    heading.tabIndex = -1;
    heading.focus({preventScroll:true});
    root.scrollIntoView({block:'start'});
  };
  $('#harmony').value=mode;$('#harmony').onchange=e=>{mode=e.target.value;setColors(harmony(seed,mode).map((c,i)=>locks[i]?colors[i]:c));};$('#seed').onchange=e=>{seed=e.target.value.toUpperCase();setColors(harmony(seed,mode).map((c,i)=>locks[i]?colors[i]:c));};$('#generate').onclick=generate;$('#save').onclick=savePalette;$('#export').onclick=exportPalette;$('#undo').onclick=()=>{if(history.length){future.push([...colors]);colors=history.pop();render();}};$('#redo').onclick=()=>{if(future.length){history.push([...colors]);colors=future.pop();render();}};$('#preview-copy').onclick=()=>copy(colors.join(', '));root.querySelectorAll('[data-lock]').forEach(b=>b.onclick=()=>{locks[+b.dataset.lock]=!locks[+b.dataset.lock];render();});root.querySelectorAll('[data-color]').forEach(input=>input.onchange=()=>setColors(colors.map((c,i)=>i===+input.dataset.color?input.value.toUpperCase():c)));root.querySelectorAll('[data-preset]').forEach(b=>b.onclick=()=>{locks.fill(false);seed=presets[+b.dataset.preset].colors[0];setColors(presets[+b.dataset.preset].colors);});$('#image-input').onchange=extractImage;
}
async function extractImage(e){const file=e.target.files[0];if(!file)return;if(file.size>20*1024*1024){toast('Choose an image smaller than 20 MB');return;}try{const image=await createImageBitmap(file),canvas=document.createElement('canvas');canvas.width=80;canvas.height=80;const ctx=canvas.getContext('2d');ctx.drawImage(image,0,0,80,80);image.close();const data=ctx.getImageData(0,0,80,80).data;const chosen=await imagePalette(data);if(!chosen.length)throw Error();while(chosen.length<5)chosen.push(chosen.at(-1));locks.fill(false);setColors(chosen);toast('Palette extracted. Your image stays on this device.');}catch{toast('Could not read that image. Try a PNG or JPEG.');}}
const names=['White','Silver','Gray','Black','Red','Maroon','Yellow','Olive','Lime','Green','Aqua','Teal','Blue','Navy','Fuchsia','Purple','Coral','Salmon','Tomato','Gold','Orange','PeachPuff','Bisque','Ivory','Khaki','Lavender','Thistle','Plum','Orchid','Violet','Indigo','SlateBlue','SteelBlue','RoyalBlue','SkyBlue','Turquoise','Aquamarine','SeaGreen','Sage','ForestGreen','DarkGreen','MintCream','Honeydew','Beige','Linen','Wheat','Tan','Chocolate','Sienna','SaddleBrown','RosyBrown','Brown','Crimson','Pink','HotPink','DeepPink','MistyRose','AliceBlue','GhostWhite','Snow','WhiteSmoke','Gainsboro','LightGray','DimGray','SlateGray','DarkSlateGray','LightSteelBlue','CadetBlue','CornflowerBlue','DodgerBlue','MidnightBlue','LightCyan','DarkCyan','MediumTurquoise','DarkTurquoise','PaleGreen','LightGreen','YellowGreen','OliveDrab','DarkOliveGreen','DarkKhaki','Goldenrod','DarkGoldenrod','DarkOrange','OrangeRed','FireBrick','IndianRed','LightCoral','DarkSalmon','LightSalmon','LightPink','PaleVioletRed','MediumVioletRed','DarkMagenta','DarkViolet','DarkOrchid','MediumOrchid','MediumPurple','RebeccaPurple'];
const named=names.filter(n=>CSS.supports('color',n)).map(name=>{const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');ctx.fillStyle=name;return {name,color:ctx.fillStyle.toUpperCase()};});
function library(){root.innerHTML=title('A WORLD OF COLOR','Find your <em>next favorite.</em>','Search named colors, HEX, or rgb(255, 120, 80). Select a color to build around it.')+`<label class="image-upload" for="color-search">Search color library</label><input class="field wide-search" id="color-search" type="search" placeholder="Try coral, #D86540, or rgb(216, 101, 64)…"><div id="library-results" class="library-grid"></div>`;const draw=()=>{const query=$('#color-search').value.trim(),parsed=parseColor(query);let list=parsed?[{name:'Your color',color:parsed},...named.map(c=>({...c,d:rgb(c.color).reduce((sum,v,i)=>sum+(v-rgb(parsed)[i])**2,0)})).sort((a,b)=>a.d-b.d).slice(0,14)]:named.filter(c=>c.name.toLowerCase().includes(query.toLowerCase())||c.color.toLowerCase().includes(query.toLowerCase()));$('#library-results').innerHTML=list.length?list.map(c=>`<button class="library-color" data-library-color="${c.color}" style="background:${c.color};color:${ink(c.color)}"><strong>${escape(c.name)}</strong><small>${c.color}</small></button>`).join(''):'<p class="empty">No matching colors. Try a name or a valid HEX / RGB value.</p>';root.querySelectorAll('[data-library-color]').forEach(b=>b.onclick=()=>{seed=b.dataset.libraryColor;locks.fill(false);tab='studio';setColors(harmony(seed,mode));});};$('#color-search').oninput=draw;draw();}
function toolColor(label,id,value){return `<label>${label}<input type="color" id="${id}" value="${value}"><input class="field color-text" id="${id}-text" aria-label="${label} HEX or RGB" value="${value}" spellcheck="false"></label>`;}
function bindColors(ids,update){for(const id of ids){$('#'+id).oninput=()=>{$('#'+id+'-text').value=$('#'+id).value.toUpperCase();update();};$('#'+id+'-text').onchange=()=>{const color=parseColor($('#'+id+'-text').value);if(color){$('#'+id).value=color;$('#'+id+'-text').value=color;update();}else{$('#'+id+'-text').value=$('#'+id).value.toUpperCase();toast('Enter a valid HEX or RGB color');}};}}
function mixer(){root.innerHTML=title('BETWEEN TWO COLORS','Meet in <em>the middle.</em>','Blend two colors, explore different modes, and bring the result into your palette.')+`<div class="panel tool-panel"><div class="tool-inputs">${toolColor('First color','mix-a',colors[0])}${toolColor('Second color','mix-b',colors[4])}<label>Mode <select class="field" id="blend-mode"><option value="normal">Normal</option><option value="multiply">Multiply</option><option value="screen">Screen</option></select></label></div><label for="ratio">Mix ratio <span id="ratio-label">50%</span></label><input id="ratio" type="range" min="0" max="100" value="50" style="width:100%;margin:20px 0"><div id="blend-result" class="blend-result"></div><div class="actions" style="margin-top:20px"><button class="btn" id="copy-mix">Copy HEX</button><button class="btn primary" id="use-mix">Build a palette →</button></div></div>`;let result;const update=()=>{result=blend($('#mix-a').value,$('#mix-b').value,+$('#ratio').value/100,$('#blend-mode').value);$('#ratio-label').textContent=$('#ratio').value+'%';$('#blend-result').style.background=result;$('#blend-result').style.color=ink(result);$('#blend-result').textContent=result;};bindColors(['mix-a','mix-b'],update);$('#ratio').oninput=update;$('#blend-mode').onchange=update;$('#copy-mix').onclick=()=>copy(result);$('#use-mix').onclick=()=>{seed=result;tab='studio';setColors(harmony(seed,mode));};update();}
function pairSample(pair) {
  return `<span class="pair-sample" aria-hidden="true" style="background:${colors[pair.background]};color:${colors[pair.text]}">Aa</span>`;
}

function contrastStrip() {
  const pairs = palettePairs(colors);
  const best = pairs[0];
  const passing = pairs.filter(pair => pair.ratio >= 4.5).length;
  return `<div class="contrast-strip">
    ${pairSample(best)}
    <div><strong>Best contrast &nbsp; ${ratioLabel(best.ratio)}</strong>
      <span>${colors[best.text]} on ${colors[best.background]}</span></div>
    <span class="pass-count">AA for normal text · ${passing} of ${pairs.length} pairs</span>
    <button class="btn" id="compare-pairs">Compare pairs →</button>
  </div>`;
}

let lastCheck;

function checker() {
  const pairs = palettePairs(colors);
  const key = colors.join();
  const pairColors = pair => [colors[pair.text], colors[pair.background]];
  const [text, background] = lastCheck?.key === key ? lastCheck.values : pairColors(pairs[0]);
  root.innerHTML = title('DESIGN FOR EVERYONE','Beautiful. <em>And readable.</em>',
    'Check your palette against WCAG contrast thresholds or enter custom HEX or RGB values.') + `
    <div class="panel tool-panel checker">
      <div class="tool-inputs">
        ${toolColor('Text', 'foreground', text)}
        ${toolColor('Background', 'background', background)}
        <div class="actions">
          <button class="btn" id="swap">⇄ Swap</button>
          <button class="btn primary" id="copy-css">Copy CSS</button>
        </div>
      </div>
      <div class="check-summary">
        <div class="contrast-preview" id="contrast-preview">
          <h2>Every word deserves to be seen.</h2>
          <p>Try your colors on this paragraph. Can you read each line as easily as the headline?</p>
        </div>
        <div class="contrast-result" id="contrast-result" role="status" aria-atomic="true"></div>
      </div>
      <div class="section-head"><h2>Palette pairings</h2><span>HIGHEST CONTRAST FIRST</span></div>
      <div class="pair-grid">
        ${pairs.map((pair, i) => `<button data-pair="${i}" class="pair"
          aria-label="Test swatch ${pair.text + 1} ${colors[pair.text]} on swatch ${pair.background + 1} ${colors[pair.background]}, ${ratioLabel(pair.ratio)}">
          ${pairSample(pair)}
          <span><strong>${ratioLabel(pair.ratio)}</strong>
            <small>${pair.ratio >= 4.5 ? 'AA normal' : pair.ratio >= 3 ? 'AA large only' : 'Below AA'}</small>
          </span>
        </button>`).join('')}
      </div>
    </div>`;
  const ids = ['foreground', 'background'];
  const buttons = root.querySelectorAll('[data-pair]');
  const preview = $('#contrast-preview');
  function update() {
    const values = ids.map(id => $('#'+id).value.toUpperCase());
    const [fg, bg] = values;
    lastCheck = {key, values};
    preview.style.color = fg;
    preview.style.background = bg;
    const ratio = contrast(fg, bg);
    const cell = min => `<td><span class="pill ${ratio < min ? 'fail' : ''}">${ratio >= min ? 'Pass' : 'Fail'}</span> ${min}:1</td>`;
    $('#contrast-result').innerHTML = `<strong>${ratioLabel(ratio)}</strong>
      <table aria-label="WCAG contrast checks">
        <thead><tr><th scope="col">Text</th><th scope="col">AA</th><th scope="col">AAA</th></tr></thead>
        <tbody><tr><th scope="row">Normal</th>${cell(4.5)}${cell(7)}</tr>
        <tr><th scope="row">Large</th>${cell(3)}${cell(4.5)}</tr></tbody>
      </table>`;
    buttons.forEach((button, i) => {
      const [a, b] = pairColors(pairs[i]);
      button.setAttribute('aria-pressed', (a === fg && b === bg) || (a === bg && b === fg));
    });
  }
  function selectPair(values) {
    ids.forEach((id, i) => {
      $('#'+id).value = values[i];
      $('#'+id+'-text').value = values[i];
    });
    update();
  }
  bindColors(ids, update);
  $('#swap').onclick = () => selectPair([...lastCheck.values].reverse());
  $('#copy-css').onclick = () => copy(`color: ${lastCheck.values[0]};\nbackground-color: ${lastCheck.values[1]};`);
  buttons.forEach((button, i) => button.onclick = event => {
    selectPair(pairColors(pairs[i]));
    if (event.detail && preview.getBoundingClientRect().top < 0) {
      $('.checker').scrollIntoView({block:'start'});
    }
  });
  update();
}
function savedView(){root.innerHTML=title('KEEP THE GOOD ONES','Your color <em>collection.</em>','Palettes are saved in this browser on this device. Export a copy to keep them elsewhere.')+(!saved.length?'<div class="panel empty">Your collection is waiting for its first palette.<br><br><button class="btn primary" id="back-studio">Create a palette →</button></div>':`<div class="saved-grid">${saved.map((p,i)=>`<div class="saved-card"><div class="saved-colors">${p.colors.map(c=>`<i style="background:${c}"></i>`).join('')}</div><div class="saved-info"><strong>${escape(p.name)}</strong><div class="actions"><button class="btn" data-open="${i}">Open palette →</button><button class="btn" data-delete="${i}" aria-label="Delete ${escape(p.name)}">Delete</button></div></div></div>`).join('')}</div>`);if($('#back-studio'))$('#back-studio').onclick=()=>{tab='studio';render();};root.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>{tab='studio';locks.fill(false);setColors(saved[+b.dataset.open].colors);});root.querySelectorAll('[data-delete]').forEach(b=>b.onclick=()=>{const next=saved.filter((_,i)=>i!==+b.dataset.delete);try{localStorage.setItem('cpc-palettes',JSON.stringify(next));saved=next;render();}catch{toast('Could not update browser storage');}});}
function render(){document.querySelectorAll('[data-tab]').forEach(b=>{b.classList.toggle('active',b.dataset.tab===tab);b.setAttribute('aria-current',b.dataset.tab===tab?'page':'false');});const labels={studio:'Palette studio',library:'Color library',mix:'Color mixer',contrast:'Contrast checker',saved:'Saved palettes'};$('#breadcrumb').innerHTML=`Workspace <b>/</b> ${labels[tab]}`;({studio,library,mix:mixer,contrast:checker,saved:savedView}[tab])();root.querySelectorAll('[data-copy]').forEach(b=>b.onclick=()=>copy(b.dataset.copy));updateCount();}
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;render();});document.addEventListener('keydown',e=>{if(e.code==='Space'&&tab==='studio'&&!['INPUT','SELECT','TEXTAREA','BUTTON','A'].includes(document.activeElement.tagName)){e.preventDefault();generate();}});render();
