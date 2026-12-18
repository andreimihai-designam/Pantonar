const fs=require('fs'),vm=require('vm'),assert=require('assert');
// Minimal DOM harness for application state and color-control regression tests.
const root=require('path').join(__dirname,'..')+'/';
const nodes=new Map(),clicks=[];function node(id){if(!nodes.has(id))nodes.set(id,{value:id==='#harmonyMode'?'shades':id==='#harmonyAngle'?'30':'',style:{},dataset:{},textContent:'',innerHTML:'',addEventListener(){},querySelectorAll(){return []},scrollIntoView(){},classList:{toggle(){}}});return nodes.get(id)}
const storage={};const ctx={console,document:{querySelector:node,querySelectorAll:()=>[],addEventListener:(type,fn)=>{if(type==='click')clicks.push(fn)}},localStorage:{getItem:k=>storage[k],setItem:(k,v)=>storage[k]=v},setTimeout(){},fetch:async()=>({json:async()=>JSON.parse(fs.readFileSync(root+'raw.json'))}),window:{},crypto:require('crypto')};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(root+'harmonies.js','utf8'),ctx);vm.runInContext(fs.readFileSync(root+'app.js','utf8'),ctx);
vm.runInContext(fs.readFileSync(root+'description.js','utf8'),ctx);
(async()=>{await new Promise(r=>setImmediate(r));const run=s=>vm.runInContext(s,ctx);
assert.equal(run('db.length'),2346);assert(node('#harmonyGrid').innerHTML.includes('PANTONE'));
assert.equal(run("harmonyColors('#FF0000','complementary')[1].hex"),'#00FFFF');
assert.equal(run("harmonyColors('#FF0000','analogous',30)[0].hex"),'#FF0080');
assert.equal(run("harmonyColors('#FF0000','shades')[0].hex"),'#800000');
for(const color of ['#000000','#FFFFFF','#808080','#79BD43','#DA291C']){assert.equal(run(`fromHsl(...toHsl('${color}'))`),color);for(const mode of ['complementary','analogous','shades','tones'])assert(run(`harmonyColors('${color}','${mode}').every(c=>valid(c.hex))`));}
run("update('#FF0000')");node('#harmonyMode').value='complementary';node('#harmonyMode').onchange();assert(node('#harmonyGrid').innerHTML.includes('#00FFFF'));
node('#shadeLightness').value=65;node('#shadeLightness').oninput();assert.equal(node('#lightnessValue').textContent,'65%');
const event={target:{dataset:{},closest:s=>s==='[data-harmony-add]'?{dataset:{harmonyAdd:'#00FFFF'}}:null}};clicks.forEach(f=>f(event));assert.equal(JSON.parse(storage['pantonar-v1']).palettes[0].colors[0].hex,'#00FFFF');assert.equal(run('current'),'#FF4D4D');
run("update('#808080')");assert(node('#harmonyDescription').textContent.includes('neutră'));assert(!node('#harmonyGrid').innerHTML.includes('NaN'));
run("update('#0072CE')");node('#pinBase').onclick();
assert.equal(run('palette().baseColor'),'#0072CE');
const originalHue=run('fineTuneHue');
node('#shadeSaturation').value=0;node('#shadeSaturation').oninput();
assert.equal(node('#heroHex').textContent,run('current'));
assert.equal(run('palette().baseColor'),'#0072CE');
node('#shadeLightness').value=0;node('#shadeLightness').oninput();assert.equal(run('current'),'#000000');
node('#shadeLightness').value=100;node('#shadeLightness').oninput();assert.equal(run('current'),'#FFFFFF');
node('#shadeLightness').value=40;node('#shadeLightness').oninput();
node('#shadeSaturation').value=100;node('#shadeSaturation').oninput();
assert(Math.abs(run('toHsl(current)[0]')-originalHue)<1);
assert.equal(node('#shadeLightness').value,40);
assert.equal(node('#hero').style.background,run('current'));
assert.equal(node('#hex').value,run('current'));
assert.equal(node('#basePreview').style.background,'#0072CE');
assert(node('#harmonyGrid').innerHTML.includes('#0072CE'));
node('#addHarmonySet').onclick();const n=run('palette().colors.length');node('#addHarmonySet').onclick();assert.equal(run('palette().colors.length'),n);
assert(run("palette().colors.some(c=>c.hex==='#0072CE')"));
assert.equal(JSON.parse(storage['pantonar-v1']).palettes[0].baseColor,'#0072CE');
const saved=run('state.active');run("state.palettes.push({id:'test',name:'Test',colors:[]});selectPalette('test')");assert.equal(run('palette().baseColor'),undefined);
run('selectPalette('+JSON.stringify(saved)+')');assert.equal(run('palette().baseColor'),'#0072CE');
node('#returnBase').onclick();assert.equal(run('current'),'#0072CE');
node('#baseHex').onchange({target:{value:'#abc'}});assert.equal(run('palette().baseColor'),'#AABBCC');
node('#baseHex').onchange({target:{value:'oops'}});assert.equal(run('palette().baseColor'),'#AABBCC');
await node('#import').onchange({target:{files:[{size:100,text:async()=>JSON.stringify({palettes:[{name:'Imported',baseColor:'#123456',colors:[]}]})}],value:''}});
assert.equal(run('palette().baseColor'),'#123456');
node('#clearBase').onclick();assert.equal(run('palette().baseColor'),undefined);
const modes=run('harmonyModes.map(m=>m.id)');assert.equal(modes.length,18);
assert.equal(new Set(modes).size,18);
assert.equal((node('#harmonyMode').innerHTML.match(/<optgroup /g)||[]).length,3);
for(const color of ['#0072CE','#79BD43','#000000','#FFFFFF','#808080']){
  run('setBase('+JSON.stringify(color)+')');
  for(const mode of modes){
    node('#harmonyMode').value=mode;node('#harmonyMode').onchange();
    assert(!/undefined|NaN/.test(node('#harmonyDescription').textContent));
    assert(!/undefined|NaN/.test(node('#harmonyGrid').innerHTML));
    assert.equal(run('palette().baseColor'),color);
    for(const angle of [5,30,60]){
      const colors=run('harmonyColors('+JSON.stringify(color)+','+JSON.stringify(mode)+','+angle+')');
      assert.equal(colors.length,10);assert.equal(new Set(colors.map(c=>c.hex)).size,10);assert(colors.some(c=>c.hex===color));
      assert(colors.every(c=>/^#[0-9A-F]{6}$/.test(c.hex)&&c.name.length));
    }
    assert.equal(node('#angleControl').hidden,!run('harmonyModes.find(m=>m.id==='+JSON.stringify(mode)+').angle'));
  }
}
assert.equal(run("harmonyColors('#FF0000','triadic')[1].hex"),'#00FF00');
assert.equal(run("harmonyColors('#FF0000','triadic')[2].hex"),'#0000FF');
assert.equal(run("harmonyColors('#FF0000','square')[2].hex"),'#00FFFF');
assert.equal(run("harmonyColors('#FF0000','splitComplementary',30)[1].hex"),'#00FF80');
node('#harmonyMode').value='monochrome';node('#harmonyMode').onchange();
node('#addHarmonySet').onclick();const total=run('palette().colors.length');node('#addHarmonySet').onclick();assert.equal(run('palette().colors.length'),total);
const parse=text=>run('interpretDescription('+JSON.stringify(text)+')');
for(const description of ['Albastru petrol închis, elegant','Bej kraft fără tentă roșiatică, natural','Verde salvie pastel, delicat','Corai intens, paletă complementară','dark blue','padure','#123456']) {
  const result=parse(description);assert(/^#[0-9A-F]{6}$/.test(result.hex));assert(modes.includes(result.mode));
}
assert.equal(parse('#123456').hex,'#123456');assert.equal(parse('#abc').hex,'#AABBCC');
assert.equal(parse('corai intens, paletă complementară').mode,'complementary');
assert(parse('bej kraft fără tentă roșiatică').interpreted.includes('fără tentă'));
assert(run('toHsl('+JSON.stringify(parse('bej kraft fără tentă roșiatică').hex)+')[0]')>=45);
assert.throws(()=>parse('o chestie imposibila'),/Nu am recunoscut/);
assert.throws(()=>parse(''),/Descrie/);assert.throws(()=>parse('albastru închis deschis'),/fie/);
const beforeGeneration=run('state.palettes.length'), oldPalette=run('JSON.stringify(palette())');
node('#colorDescription').value='Albastru petrol închis';node('#descriptionForm').onsubmit({preventDefault(){}});
assert.equal(run('state.palettes.length'),beforeGeneration+1);
assert.equal(run('palette().colors.length'),10);assert.equal(run('palette().baseColor'),run('current'));
assert.equal(JSON.parse(storage['pantonar-v1']).palettes.at(-1).colors.length,10);
assert.equal(run('JSON.stringify(state.palettes[state.palettes.length-2])'),oldPalette);
const afterGeneration=run('state.palettes.length');node('#colorDescription').value='abracadabra';run('generateFromDescription()');assert.equal(run('state.palettes.length'),afterGeneration);
assert(node('#descriptionResult').textContent.includes('Nu am recunoscut'));
console.log('PASS: all 18 modes, grouped selector, primary-color geometry, neutral/extreme inputs, adjustable angle visibility, fixed base preserved; live hero and HEX updates, stable hue through gray/black/white, fixed base independence and persistence, palette switch, import, add set deduplication; full script initialization, catalog integration, HSL roundtrip, complementary/adjacent/shades/tones, neutral extremes, controls, palette addition and persistence.');})().catch(e=>{console.error(e);process.exitCode=1});
