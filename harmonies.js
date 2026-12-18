const harmonyModes = [
  {id:'shades',group:'Nuanțe din aceeași culoare',label:'Mai închis / mai deschis',description:'Același ton cromatic și aceeași saturație, cu luminozitate diferită. Procentele arată deplasarea luminozității către negru sau alb.'},
  {id:'tones',group:'Nuanțe din aceeași culoare',label:'Intensitate diferită · până la gri',description:'Același ton cromatic și aceeași luminozitate, cu saturație redusă până la gri.'},
  {id:'tints',group:'Nuanțe din aceeași culoare',label:'Nuanțe deschise',description:'Baza și patru trepte de luminozitate către alb, păstrând tonul și saturația HSL.'},
  {id:'shadows',group:'Nuanțe din aceeași culoare',label:'Nuanțe închise',description:'Baza și patru trepte de luminozitate către negru, păstrând tonul și saturația HSL.'},
  {id:'monochrome',group:'Nuanțe din aceeași culoare',label:'Scară monocromatică extinsă',description:'Șapte trepte de luminozitate HSL, de la 10% la 90%, plus baza originală. Același ton și aceeași saturație.'},
  {id:'analogous',group:'Armonii pe cercul cromatic',label:'Culori adiacente',angle:true,description:'Baza și două culori vecine. Unghiul controlează distanța față de bază.'},
  {id:'analogousWide',group:'Armonii pe cercul cromatic',label:'Culori adiacente extinse',angle:true,description:'Baza și patru vecine, la ±1 și ±2 pași de unghi. Unghiurile mici produc combinații mai apropiate.'},
  {id:'complementary',group:'Armonii pe cercul cromatic',label:'Culoare complementară',description:'Baza și culoarea opusă pe cercul HSL, la 180°, cu aceeași saturație și luminozitate.'},
  {id:'splitComplementary',group:'Armonii pe cercul cromatic',label:'Complementare divizate',angle:true,description:'Baza și două culori de o parte și de alta a complementarei. Unghiul controlează abaterea față de 180°.'},
  {id:'doubleComplementary',group:'Armonii pe cercul cromatic',label:'Complementare duble',angle:true,description:'Două perechi complementare: baza, o vecină la unghiul ales și opusele lor la 180°.'},
  {id:'triadic',group:'Armonii pe cercul cromatic',label:'Triadică',description:'Trei culori distribuite egal pe cercul HSL: baza, +120° și +240°.'},
  {id:'square',group:'Armonii pe cercul cromatic',label:'Tetradică pătrată',description:'Patru culori distribuite egal, la intervale de 90°: două perechi complementare.'},
  {id:'tetradic',group:'Armonii pe cercul cromatic',label:'Tetradică dreptunghiulară',description:'Două perechi complementare la 0°, 60°, 180° și 240° față de bază.'},
  {id:'pastel',group:'Stiluri de paletă',label:'Pastel · delicat și luminos',description:'Baza plus vecine și o complementară cu saturație redusă și luminozitate ridicată. Rețetă de explorare în HSL.'},
  {id:'vivid',group:'Stiluri de paletă',label:'Intens · culori vii',description:'Baza plus vecine și o complementară cu saturație crescută și luminozitate medie. Rețetă de explorare în HSL.'},
  {id:'muted',group:'Stiluri de paletă',label:'Estompat · culori temperate',description:'Baza plus tonuri apropiate cu saturație redusă și luminozități variate.'},
  {id:'earthy',group:'Stiluri de paletă',label:'Natural · tonuri pământii',description:'Baza alături de tonuri calde de bej, ocru și brun cu saturație redusă. Combinație stilistică, nu o armonie geometrică.'},
  {id:'neutrals',group:'Stiluri de paletă',label:'Neutre · fundaluri și accente',description:'Baza plus patru tonuri aproape neutre, de la închis la deschis, ușor influențate de tonul bazei.'}
];
let fineTuneHue = 0;
/* HSL harmonies use digital sRGB, not physical pigment mixing. */
function toHsl(color) {
  const [r,g,b] = rgb(color).map(v => v/255);
  const max = Math.max(r,g,b), min = Math.min(r,g,b), d = max-min;
  const l = (max+min)/2;
  let h = 0;
  if (d) {
    if (max === r) h = ((g-b)/d)%6;
    else if (max === g) h = (b-r)/d+2;
    else h = (r-g)/d+4;
    h = (h*60+360)%360;
  }
  return [h, d ? d/(1-Math.abs(2*l-1))*100 : 0, l*100];
}
function fromHsl(h,s,l) {
  h = ((h%360)+360)%360; s = Math.max(0,Math.min(100,s))/100; l = Math.max(0,Math.min(100,l))/100;
  const c = (1-Math.abs(2*l-1))*s, x = c*(1-Math.abs((h/60)%2-1)), m = l-c/2;
  const v = h<60 ? [c,x,0] : h<120 ? [x,c,0] : h<180 ? [0,c,x] : h<240 ? [0,x,c] : h<300 ? [x,0,c] : [c,0,x];
  return hex(v.map(n => (n+m)*255));
}
function harmonySeeds(base, mode, angle=30) {
  const [h,s,l] = toHsl(base);
  const item = (name,H,S,L) => ({name,hex:fromHsl(H,S,L)});
  const original = {name:'Culoarea de bază',hex:base};
  if (mode === 'complementary') return [original,item('Complementară · 180°',h+180,s,l)];
  if (mode === 'analogous') return [item('Adiacentă · −'+angle+'°',h-angle,s,l),original,item('Adiacentă · +'+angle+'°',h+angle,s,l)];
  const rotations = offsets => offsets.map(offset => offset===0 ? original : item('Ton · +'+offset+'°',h+offset,s,l));
  if (mode === 'analogousWide') return [-2,-1,0,1,2].map(n => n===0 ? original : item('Adiacentă · '+(n>0?'+':'')+(n*angle)+'°',h+n*angle,s,l));
  if (mode === 'splitComplementary') return rotations([0,180-angle,180+angle]);
  if (mode === 'doubleComplementary') return rotations([0,angle,180,180+angle]);
  if (mode === 'triadic') return rotations([0,120,240]);
  if (mode === 'square') return rotations([0,90,180,270]);
  if (mode === 'tetradic') return rotations([0,60,180,240]);
  if (mode === 'tints') return [original,...[.2,.4,.6,.8].map(v=>item('Spre alb · '+Math.round(v*100)+'%',h,s,l+(100-l)*v))];
  if (mode === 'shadows') return [original,...[.2,.4,.6,.8].map(v=>item('Spre negru · '+Math.round(v*100)+'%',h,s,l*(1-v)))];
  if (mode === 'monochrome') return [original,...[10,23,37,50,63,77,90].map(v=>item('Luminozitate '+v+'%',h,s,v))];
  if (mode === 'pastel') return [original,...[-30,0,30,180].map((v,i)=>item('Pastel '+(i+1),h+v,s*.45,78+(i%2)*8))];
  if (mode === 'vivid') return [original,...[-30,0,30,180].map((v,i)=>item('Intens '+(i+1),h+v,s===0?0:Math.min(100,s+(100-s)*.7),45+(i%2)*12))];
  if (mode === 'muted') return [original,...[-30,0,30,180].map((v,i)=>item('Estompat '+(i+1),h+v,s*.3,30+i*16))];
  if (mode === 'earthy') return [original,item('Bej',40,25,82),item('Ocru temperat',38,35,55),item('Brun',28,25,30),item('Gri cald',35,8,62)];
  if (mode === 'neutrals') return [original,...[15,35,75,95].map(v=>item('Neutru · L '+v+'%',h,Math.min(s,8),v))];
  if (mode === 'tones') return [0,.25,.5,.75,1].map(f => item('Saturație '+Math.round(s*f)+'%',h,s*f,l));
  return [item('Mai închisă · 50%',h,s,l*.5),item('Mai închisă · 25%',h,s,l*.75),original,item('Mai deschisă · 25%',h,s,l+(100-l)*.25),item('Mai deschisă · 50%',h,s,l+(100-l)*.5)];
}
// Keep the harmony's anchor hues, then expand with tonal variations to 10 unique swatches.
function harmonyColors(base, mode, angle=30) {
  const seeds=harmonySeeds(base,mode,angle), result=[], seen=new Set();
  const add=c=>{if(result.length<10&&!seen.has(c.hex)){result.push(c);seen.add(c.hex);}};
  seeds.forEach(add);add({name:'Culoarea de bază',hex:base});
  const [h,s,l]=toHsl(base);
  if(['shades','tints','shadows','monochrome','tones'].includes(mode)) {
    for(let i=1;i<=9&&result.length<10;i++) {
      const t=i/10;
      const L=mode==='tints'?l+(100-l)*t:mode==='shadows'?l*(1-t):mode==='tones'?l:5+90*t;
      add({name:mode==='tones'?'Intensitate · '+Math.round(s*t)+'%':'Nuanță · L '+Math.round(L)+'%',hex:fromHsl(h,mode==='tones'?s*t:s,L)});
    }
  } else {
    for(const delta of [-18,18,-30,30,-10,10]) for(const seed of seeds) {
      const [H,S,L]=toHsl(seed.hex);
      add({name:seed.name+' · '+(delta<0?'mai închis':'mai deschis'),hex:fromHsl(H,S,Math.max(3,Math.min(97,L+delta)))});
    }
  }
  // Pure white/black and very low chroma may collapse a whole family to one HEX.
  for(const i of [10,90,20,80,30,70,40,60,50,5,95,15,85,25,75,35,65,45,55]) add({name:'Variație tonală · L '+i+'%',hex:fromHsl(h,s,i)});
  return result;
}
function harmonyCard(color) {
  const v = rgb(color.hex), target = lab(color.hex);
  let best = null, distance = Infinity;
  for (const c of db) {
    const d = Math.hypot(...c.lab.map((n,i)=>n-target[i]));
    if (d < distance) {best=c;distance=d;}
  }
  return `<article class="card"><div class="card-color" style="background:${color.hex}"></div><div class="card-body"><strong>${esc(color.name)}</strong><p><b>${color.hex}</b><br>RGB ${v.join(' / ')}<br>CMYK ≈ ${cmyk(v).join(' / ')} %</p><p>${best ? '≈ PANTONE '+esc(best.name)+'<br>ΔE76 '+distance.toFixed(2) : 'Reper Pantone indisponibil'}</p><div class="harmony-actions"><button data-color="${color.hex}">Selectează</button><button data-harmony-add="${color.hex}">+ În paletă</button></div></div></article>`;
}
function renderCustomShade() {
  const h = fineTuneHue;
  const s = +$('#shadeSaturation').value, l = +$('#shadeLightness').value;
  $('#saturationValue').textContent = s+'%';
  $('#lightnessValue').textContent = l+'%';
  $('#customShade').innerHTML = harmonyCard({name:'Nuanță ajustată',hex:current});
}
function renderHarmonies(reset) {
  const mode = $('#harmonyMode').value, angle = +$('#harmonyAngle').value;
  const base = harmonyBase();
  const [h,s,l] = toHsl(base);
  $('#angleControl').hidden = !harmonyModes.find(m=>m.id===mode)?.angle;
  $('#angleValue').textContent = angle+'°';
  const selectedMode = harmonyModes.find(m=>m.id===mode) || harmonyModes[0];
  $('#harmonyDescription').textContent = selectedMode.description+' Sunt afișate 10 culori: reperele armoniei și variații tonale. La alb/negru, dacă nu există suficiente nuanțe distincte în direcția aleasă, setul este completat cu o scară tonală.'+(s<.01 ? ' Baza este neutră, fără ton cromatic definit. Rotațiile de ton rămân neutre; paleta Natural folosește repere calde prestabilite.' : '');
  $('#harmonyGrid').innerHTML = harmonyColors(base,mode,angle).map(harmonyCard).join('');
  if (reset) {
    const [selectedHue,selectedSaturation,selectedLightness] = toHsl(current);
    fineTuneHue = selectedHue;
    $('#shadeSaturation').value = Math.round(selectedSaturation);
    $('#shadeLightness').value = Math.round(selectedLightness);
  }
  renderCustomShade();
  renderBase();
}
function initHarmonies() {
  const selected = $('#harmonyMode').value || 'shades';
  const groups = [...new Set(harmonyModes.map(m=>m.group))];
  $('#harmonyMode').innerHTML = groups.map(group=>`<optgroup label="${esc(group)}">${harmonyModes.filter(m=>m.group===group).map(m=>`<option value="${m.id}">${esc(m.label)}</option>`).join('')}</optgroup>`).join('');
  $('#harmonyMode').value = harmonyModes.some(m=>m.id===selected)?selected:'shades';
  $('#harmonyMode').onchange = () => renderHarmonies(false);
  $('#harmonyAngle').oninput = () => renderHarmonies(false);
  $('#shadeSaturation').oninput = applyFineTune;
  $('#shadeLightness').oninput = applyFineTune;
  $('#pinBase').onclick = () => setBase(current);
  $('#returnBase').onclick = () => {cancelEdit();update(harmonyBase());};
  $('#clearBase').onclick = () => {delete palette().baseColor;save();renderHarmonies(false);};
  $('#basePicker').oninput = e => setBase(e.target.value);
  $('#baseHex').onchange = e => {
    let value=e.target.value.trim();if(!value.startsWith('#'))value='#'+value;
    if(/^#[0-9a-f]{3}$/i.test(value))value='#'+value.slice(1).split('').map(c=>c+c).join('');
    if(valid(value))setBase(value);else{toast('Introdu un cod HEX valid pentru bază.');renderBase();}
  };
  $('#addHarmonySet').onclick = () => {
    const base=harmonyBase(), colors=[{name:'Culoare de bază',hex:base},...harmonyColors(base,$('#harmonyMode').value,+$('#harmonyAngle').value)];
    const existing=new Set(palette().colors.map(c=>c.hex.toUpperCase()));
    for(const c of colors)if(!existing.has(c.hex)){palette().colors.push(c);existing.add(c.hex);}
    save();toast('Baza și armonia au fost adăugate, fără duplicate.');
  };
  document.addEventListener('click',e => {
    const button = e.target.closest('[data-harmony-add]');
    if (!button || !valid(button.dataset.harmonyAdd)) return;
    palette().colors.push({name:'Nuanță '+(palette().colors.length+1),hex:button.dataset.harmonyAdd});
    save();toast('Nuanță adăugată în paletă');
  });
}

function harmonyBase() {
  return valid(palette().baseColor) ? palette().baseColor : current;
}
function setBase(color) {
  if (!valid(color)) return;
  palette().baseColor = color.toUpperCase();
  save();renderHarmonies(false);
}
function applyFineTune() {
  update(fromHsl(fineTuneHue,+$('#shadeSaturation').value,+$('#shadeLightness').value),false);
}
function renderBase() {
  const fixed=valid(palette().baseColor), base=harmonyBase();
  $('#basePicker').value=base;
  $('#baseHex').value=fixed?base:'';
  $('#baseStatus').textContent=fixed?'Bază fixă: '+base:'Nicio bază fixată';
  $('#returnBase').disabled=!fixed;
  $('#clearBase').disabled=!fixed;
  $('#harmonySource').textContent=fixed?'Armonii pornind de la baza fixă '+base:'Armonii pornind de la culoarea selectată';
  $('#basePreview').style.background=base;
  $('#basePreviewChip').style.background=current;
  $('#basePreviewChip').style.color=lab(current)[0]>60?'#17202b':'#ffffff';
  $('#basePreviewChip').textContent=current;
  $('#basePreviewLabel').textContent='Culoarea selectată pe '+(fixed?'fundalul fixat':'fundalul curent');
}
