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
function harmonyColors(base, mode, angle=30) {
  const [h,s,l] = toHsl(base);
  const item = (name,H,S,L) => ({name,hex:fromHsl(H,S,L)});
  const original = {name:'Culoarea de bază',hex:base};
  if (mode === 'complementary') return [original,item('Complementară · 180°',h+180,s,l)];
  if (mode === 'analogous') return [item('Adiacentă · −'+angle+'°',h-angle,s,l),original,item('Adiacentă · +'+angle+'°',h+angle,s,l)];
  if (mode === 'tones') return [0,.25,.5,.75,1].map(f => item('Saturație '+Math.round(s*f)+'%',h,s*f,l));
  return [item('Mai închisă · 50%',h,s,l*.5),item('Mai închisă · 25%',h,s,l*.75),original,item('Mai deschisă · 25%',h,s,l+(100-l)*.25),item('Mai deschisă · 50%',h,s,l+(100-l)*.5)];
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
  $('#angleControl').hidden = mode !== 'analogous';
  $('#angleValue').textContent = angle+'°';
  const descriptions = {
    shades:'Același ton cromatic și aceeași saturație, cu luminozitate diferită. Procentele arată deplasarea luminozității către negru sau alb.',
    analogous:'Culori vecine pe cercul cromatic, cu aceeași saturație și luminozitate. Reglează unghiul pentru variații mai apropiate sau mai îndepărtate.',
    complementary:'Culoarea opusă pe cercul cromatic HSL, la 180°, cu aceeași saturație și luminozitate.',
    tones:'Același ton cromatic și aceeași luminozitate, cu saturație redusă până la gri.'
  };
  $('#harmonyDescription').textContent = descriptions[mode]+(s<.01 ? ' Culoarea de bază este neutră: nu are ton cromatic definit, deci armoniile rămân neutre. Reglarea saturației va porni de la roșu (H = 0°).' : '');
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
