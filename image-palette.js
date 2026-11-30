import {hex} from './color.js';
let paletteModule;
export async function imagePalette(data) {
  paletteModule ??= fetch(new URL('./palette.wasm', import.meta.url))
    .then(r => r.arrayBuffer()).then(bytes => WebAssembly.instantiate(bytes))
    .then(result => result.instance.exports).catch(() => null);
  const wasm = await paletteModule;
  if (wasm) {
    const address = wasm.reserve(data.length);
    const pixels = new Uint8Array(wasm.memory.buffer, address, Math.max(15, data.length));
    pixels.set(data);
    const count = wasm.extract(data.length);
    return Array.from({length: count}, (_, i) => hex(Array.from(pixels.subarray(i*3, i*3+3))));
  }
  const bins=new Map();for(let i=0;i<data.length;i+=4){if(data[i+3]<128)continue;const key=[data[i],data[i+1],data[i+2]].map(v=>Math.round(v/32)*32).join(',');const item=bins.get(key)||{n:0,sum:[0,0,0]};item.n++;for(let j=0;j<3;j++)item.sum[j]+=data[i+j];bins.set(key,item);}return [...bins.values()].sort((a,b)=>b.n-a.n).slice(0,5).map(item=>hex(item.sum.map(v=>v/item.n)));
}
