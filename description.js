/* Offline keyword interpreter: no API, credentials, or remote prompt processing. */
const descriptionColors = [
  ['albastru petrol|petrol blue|petrol|teal','#176B73'],
  ['verde salvie|sage green|salvie|sage','#9AAE91'],
  ['verde masliniu|olive green|masliniu|olive|kaki|khaki','#80804A'],
  ['verde smarald|emerald green|smarald|emerald','#13866A'],
  ['verde menta|mint green|menta|mint','#A2D9BE'],
  ['albastru marin|navy blue|bleumarin|navy','#203B60'],
  ['albastru cobalt|cobalt blue|cobalt','#2855B6'],
  ['albastru cer|sky blue|bleu','#80BEDC'],
  ['roz pudrat|dusty pink|pudrat','#D8AFBA'],
  ['roz somon|salmon pink|somon|salmon','#E8A294'],
  ['roz fucsia|fuchsia|fucsia','#CA3188'],
  ['rosu burgund|burgundy|burgund|visiniu|bordeaux','#752F45'],
  ['teracota|terracotta|caramiziu','#B7684F'],
  ['lavanda|lavender|liliac|lilac','#B8A0D4'],
  ['turcoaz|turquoise|aqua','#39B8B4'],
  ['mustar|mustard|ocru|ochre','#BC963F'],
  ['bej kraft|natural kraft|kraft|craft','#B6A477'],
  ['ciocolatiu|chocolate|ciocolata','#684637'],
  ['cappuccino|cafea|coffee|caramel','#A78563'],
  ['corai|coral','#EE7C6A'],
  ['piersica|peach','#EDBA97'],
  ['ivoriu|ivory|fildes','#EEE7D2'],
  ['crem|cream|vanilie|vanilla','#E9DCB4'],
  ['bej|beige|nisip|sand','#C9B78F'],
  ['gri antracit|charcoal|antracit','#3C4145'],
  ['argintiu|silver','#BFC3C7'],
  ['auriu|gold|golden','#BC9A46'],
  ['albastru|blue','#3478B9'],['verde|green','#489765'],
  ['rosu|red','#C43C3B'],['galben|yellow','#EBC747'],
  ['portocaliu|orange','#E68B3D'],['violet|purple|mov','#8855AC'],
  ['roz|pink','#D785AD'],['maro|brown','#85644A'],
  ['gri|gray|grey','#858585'],['negru|black','#242424'],['alb|white','#F4F4F2']
];
const normalizeDescription = value => String(value).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const hasDescriptionTerm = (text,terms) => terms.split('|').some(term=>new RegExp('(^|[^a-z])'+term+'(?=$|[^a-z])').test(text));
function interpretDescription(value) {
  const full=normalizeDescription(value).trim();
  if(!full)throw Error('Descrie o culoare, de exemplu „albastru petrol închis”.');
  // Excluded color words must not become the main color.
  const exclusions=[...full.matchAll(/(?:fara|without|nu vreau|no)\s+(?:(?:o|un|tenta|ton|tonuri|undertone|de|a|an)\s+)*([a-z]+)/g)].map(m=>m[1]);
  const text=full.replace(/(?:fara|without|nu vreau|no)\s+(?:(?:o|un|tenta|ton|tonuri|undertone|de|a|an)\s+)*[a-z]+/g,'');
  const hexMatch=text.match(/#(?:[0-9a-f]{6}|[0-9a-f]{3})(?![0-9a-z])/i);
  let color,name;
  if(hexMatch){color=hexMatch[0].toUpperCase();if(color.length===4)color='#'+color.slice(1).split('').map(c=>c+c).join('');name=color;}
  else {
    const found=descriptionColors.find(([terms])=>hasDescriptionTerm(text,terms));
    if(found){color=found[1];name=found[0].split('|')[0];}
    else {
      const themes=[['ocean|marin|mare|oceanic','#247D98','ocean'],['padure|forest|botanic|botanical','#437459','pădure'],['pamantiu|natural|earthy','#AB946C','natural'],['elegant|eleganta|premium|luxury','#34485E','elegant'],['romantic|romantica','#CE9DAF','romantic'],['apus|sunset|tomnatic|autumn','#CB8759','apus']];
      const theme=themes.find(([terms])=>hasDescriptionTerm(text,terms));
      if(!theme)throw Error('Nu am recunoscut o culoare. Adaugă un nume precum albastru, verde salvie, bej kraft sau un cod HEX.');
      [,color,name]=theme;
    }
  }
  let [h,s,l]=toHsl(color);const interpreted=[name];
  const dark=hasDescriptionTerm(text,'inchis|inchisa|dark|profund|profunda');
  const light=hasDescriptionTerm(text,'deschis|deschisa|light|luminos|luminoasa');
  if(dark&&light)throw Error('Alege fie „închis”, fie „deschis” pentru culoarea de bază.');
  if(dark){l=Math.max(8,l*.65);interpreted.push('închis');}
  if(light){l=l+(100-l)*.4;interpreted.push('deschis');}
  let mode='analogousWide';
  if(hasDescriptionTerm(text,'pastel|delicat|delicata|soft')){s*=.6;l=Math.max(l,77);mode='pastel';interpreted.push('pastel');}
  if(hasDescriptionTerm(text,'intens|intensa|viu|vie|vibrant|vibranta|vivid')){s=Math.min(100,s+(100-s)*.6);mode='vivid';interpreted.push('intens');}
  if(hasDescriptionTerm(text,'estompat|estompata|discret|discreta|muted|prafuit')){s*=.55;mode='muted';interpreted.push('estompat');}
  if(hasDescriptionTerm(text,'natural|pamantiu|earthy'))mode='earthy';
  if(hasDescriptionTerm(text,'neutru|neutra|neutral')){s=Math.min(s,12);mode='neutrals';interpreted.push('neutru');}
  if(hasDescriptionTerm(text,'cald|calda|warm')){const d=((45-h+540)%360)-180;h=(h+d*.12+360)%360;interpreted.push('cald');}
  if(hasDescriptionTerm(text,'rece|cool')){const d=((220-h+540)%360)-180;h=(h+d*.12+360)%360;interpreted.push('rece');}
  for(const excluded of exclusions) {
    if(/^(ros|red|roz|pink)/.test(excluded)) {
      if(h<45||h>320)h=48;
      interpreted.push('fără tentă roșiatică/roz');
    } else if(/^(galb|yellow)/.test(excluded)) {
      if(h>=35&&h<=70)h=28;
      interpreted.push('fără tentă galbenă');
    } else throw Error('Nu pot interpreta excluderea „'+excluded+'”. Folosește o culoare explicită și reglajele de nuanță.');
  }
  if(hasDescriptionTerm(text,'complementara|complementar|complementary'))mode='complementary';
  if(hasDescriptionTerm(text,'triadic|triadica'))mode='triadic';
  if(hasDescriptionTerm(text,'monocrom|monocroma|monochrome'))mode='monochrome';
  return {hex:fromHsl(h,s,l),mode,interpreted:interpreted.join(' · ')};
}
function generateFromDescription() {
  const input=$('#colorDescription').value.trim();
  try {
    const result=interpretDescription(input);
    const colors=harmonyColors(result.hex,result.mode);
    const p={id:crypto.randomUUID(),name:input.slice(0,70),baseColor:result.hex,colors};
    state.palettes.push(p);selectPalette(p.id);
    $('#harmonyMode').value=result.mode;
    cancelEdit();update(result.hex);switchTab('studio');
    $('#descriptionResult').textContent='Interpretare: '+result.interpreted+'. Bază '+result.hex+' · Paletă nouă salvată cu '+colors.length+' culori. Poți ajusta rezultatul mai jos.';
  } catch(error) {$('#descriptionResult').textContent=error.message;}
}
$('#descriptionForm').onsubmit=e=>{e.preventDefault();generateFromDescription();};
document.querySelectorAll('[data-description]').forEach(button=>button.onclick=()=>{$('#colorDescription').value=button.dataset.description;generateFromDescription();});
