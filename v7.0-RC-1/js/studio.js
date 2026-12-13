(function (WW) {
  'use strict';
  const {R, D, U, MOD} = WW;
  const key = 'ww_rc1_art';
  let style = 4;
  try {
    const choice = Number(localStorage.getItem(key));
    if ([1,2,3,4].includes(choice)) style = choice;
  } catch {}
  const textures = new Image();
  const sheet = new Image();
  const patterns = new Map();
  const cache = new Map();
  const fallback = R.drawCarTop;
  const models = D.fleet;
  const swatches = ['#154537','#239694','#edb539','#b82122','#15151b','#cdb69c','#702030','#d82626','#699fc9','#212e48'];
  // Crop bounds followed by windshield, roof edges and deck in percent.
  const geometry = [
    [29,20,598,262, 29,43,74,84], [646,23,1221,261, 29,38,70,80],
    [74,275,550,503, 35,44,76,84], [645,262,1200,508, 30,44,91,95],
    [24,509,601,741, 35,49,66,81], [645,508,1219,739, 32,45,88,94],
    [33,742,594,984, 30,43,69,91], [646,740,1167,986, 32,48,70,77],
    [31,987,595,1236, 25,37,53,56], [645,987,1200,1236, 39,45,82,87]
  ];
  function canvas(width,height) {
    const element = document.createElement('canvas');
    element.width = width;
    element.height = height;
    return element;
  }
  const props = new Image();
  props.src = 'art/props.png';
  const crops = [[0,20,284,291], [290,76,272,200], [577,69,283,215], [863,115,391,119]];
  R.prop = function (ctx, id, x, y, width, height) {
    if (!props.naturalWidth) return false;
    const [left, top, w, h] = crops[id];
    ctx.drawImage(props,left,top + (style-1)*313,w,h,x,y,width,height);
    return true;
  };
  textures.src = 'art/terrain.png';
  sheet.src = 'art/cars-' + style + '.png';
  R.material = function (ctx, index, base) {
    if (!textures.naturalWidth) return base;
    if (patterns.has(index)) return patterns.get(index);
    const tile = canvas(192,192);
    const g = tile.getContext('2d');
    const w = textures.width / 4, h = textures.height / 4;
    g.drawImage(textures,index*w+3,(style-1)*h+3,w-6,h-6,0,0,192,192);
    g.fillStyle = base;
    g.globalAlpha = [.35,.22,.33,.24][style-1];
    g.fillRect(0,0,192,192);
    const pattern = ctx.createPattern(tile,'repeat');
    pattern.setTransform(new DOMMatrix().scale(4/192));
    patterns.set(index,pattern);
    return pattern;
  };
  function zones(index) {
    const [,,,,front,roof,back,deck] = geometry[index];
    const middle = (roof + back) / 2;
    const list = {
      hood:[4,17,front-4,66], roof:[roof,18,back-roof,64],
      trunk:[deck,17,96-deck,66], fbump:[0,14,4,72], rbump:[96,14,4,72]
    };
    for (const side of ['l','r']) {
      const y = side === 'l' ? 82 : 0;
      list['f'+side] = [0,y,front,18];
      list['r'+side] = [back,y,100-back,18];
      list['df'+side] = [front,y,middle-front,18];
      list['dr'+side] = [middle,y,back-middle,18];
    }
    return list;
  }
  // Atlas coordinates run nose-left in percentages. Part helpers use nose-right metres.
  function exposePanel(g, car, part, rect) {
    const model = D.models[car.model];
    const length = model.L;
    const width = model.W * 1.13;
    const [x, y, w, h] = rect;
    const left = (.5 - (x + w) / 100) * length;
    const top = (.5 - (y + h) / 100) * width;
    const right = (.5 - x / 100) * length;
    const bottom = (.5 - y / 100) * width;
    g.save();
    g.beginPath();
    g.rect(...rect);
    g.clip();
    if (part.endsWith('bump')) {
      g.clearRect(...rect);
    } else {
      // Preserve the original sprite's alpha even at a curved fender or door.
      g.globalCompositeOperation = 'source-atop';
    }
    g.translate(50, 50);
    g.scale(-100 / length, -100 / width);
    R.underPanel(g, car, part, [left, top, right, bottom], {L: length, hw: model.W / 2});
    if (part === 'roof' && !R.art.gone(car, 'interior')) {
      const rows = model.body === 'sedan' || model.body === 'wagon' || model.body === 'suv' ? 2 : 1;
      const pitch = (right - left) / rows;
      const seatWidth = (bottom - top) * .39;
      for (let row = 0; row < rows; row++) {
        for (const side of [-1, 1]) {
          R.art.seat(g, left + pitch * (row + .5), side * seatWidth * .62,
            Math.min(.55, pitch * .8), seatWidth, R.art.intCol(car));
        }
      }
    }
    g.restore();
  }
  function compose(car, index, options) {
    const tile = canvas(512,224);
    const g = tile.getContext('2d');
    const [x,y,right,bottom,front,roof,back,deck] = geometry[index];
    const sx = sheet.width / 1254, sy = sheet.height / 1254;
    const offset = style === 1 ? [0,7,17,24,28][index>>1] : 0;
    const y0 = y + offset, y1 = Math.min(1254,bottom + offset);
    g.drawImage(sheet,x*sx,y0*sy,(right-x)*sx,(y1-y0)*sy,0,0,512,224);
    g.scale(5.12,2.24);
    const rng = U.mk(car.seed || 1);
    const missing = id => R.art.gone(car,id);
    const openPanel = D.models[car.model].layout === 'RR' ? 'trunk' : 'hood';
    for (const [part,rect] of Object.entries(zones(index))) {
      const p = car.body?.[part];
      if (p?.off || (part === openPanel && options.hood)) {
        exposePanel(g, car, part, rect);
        continue;
      }
      const color = R.art.col(car,part);
      g.save();
      g.beginPath();
      g.rect(...rect);
      g.clip();
      g.globalCompositeOperation = 'source-atop';
      if (color && color !== swatches[index] && !part.endsWith('bump')) {
        g.globalAlpha = p?.color ? .56 : .34;
        g.fillStyle = color;
        g.fillRect(...rect);
      }
      if (p) {
        const [left,top,width,height] = rect;
        g.fillStyle = '#dbc7aa';
        g.globalAlpha = Math.max(0,100-p.paint)*.003;
        g.fillRect(...rect);
        g.globalAlpha = .82;
        for (let i=0; i<Math.floor(p.rust*.7); i++) {
          g.fillStyle = rng()>.5 ? '#6d3220' : '#ac542a';
          g.fillRect(left+rng()*width,top+height*rng(),.25+rng(),.5+rng()*2);
        }
        if (p.dent < 78) {
          const dx = left+width*.55, dy = top+height*.45;
          const dent = g.createRadialGradient(dx,dy,0,dx,dy,6);
          dent.addColorStop(0,'#1a110daa');
          dent.addColorStop(.65,'#ffffff45');
          dent.addColorStop(1,'#fff0');
          g.fillStyle = dent;
          g.fillRect(...rect);
        }
      }
      g.restore();
    }
    if (missing('interior')) {
      exposePanel(g, car, 'glass', [front,18,roof-front,64]);
      exposePanel(g, car, 'glass', [back,18,deck-back,64]);
      if (car.model === 'roadster') exposePanel(g, car, 'roof', [roof,18,back-roof,64]);
    }
    g.globalCompositeOperation = 'source-atop';
    for (const [id,left,top] of [['hl_fl',1,65],['hl_fr',1,14],['tl_rl',94,65],['tl_rr',94,14]]) {
      if (!missing(id)) continue;
      g.fillStyle = '#101314';
      g.fillRect(left,top,5,21);
      g.fillStyle = '#454746';
      g.fillRect(left+1,top+2,3,17);
      if (!missing('wiring')) {
        g.fillStyle = '#ebad46';
        g.fillRect(left+1,top+4,.65,11);
        g.fillStyle = '#cf5339';
        g.fillRect(left+2,top+6,.7,12);
      }
    }
    return tile;
  }
  R.drawCarTop = function (ctx, car, options = {}) {
    // Display retired cars in existing saves without changing their VIN, parts or value.
    if (!models.includes(car.model)) car = {...car, model: D.fleetModel(car.model)};
    const index = models.indexOf(car.model);
    if (index < 0 || !sheet.naturalWidth) return fallback(ctx,car,options);
    const model = D.models[car.model];
    const signature = JSON.stringify([index,car.seed,car.color,car.body,options.hood,
      Object.keys(car.nodes || {}).filter(id => R.art.gone(car,id))]);
    let sprite = cache.get(signature);
    if (!sprite) {
      sprite = compose(car,index,options);
      if (cache.size >= 72) cache.delete(cache.keys().next().value);
      cache.set(signature,sprite);
    }
    ctx.save();
    if (!options.noShadow) {
      const shift = options.lift ? .3 : .1;
      ctx.fillStyle = 'rgba(0,0,0,.32)';
      R.art.rr(ctx,-model.L/2+shift,-model.W/2+shift,model.L,model.W,.45);
      ctx.fill();
    }
    if (R.art.gone(car, 'wheels')) {
      for (const axle of [-1, 1]) {
        for (const side of [-1, 1]) {
          R.art.stand(ctx, axle * model.L * .31, side * (model.W / 2 + .02), side);
        }
      }
    }
    ctx.rotate(Math.PI);
    const width = model.W * 1.13;
    ctx.drawImage(sprite,-model.L/2,-width/2,model.L,width);
    ctx.restore();
  };
  const show = MOD.show;
  MOD.show = function (html,cls,id) {
    const menu = html.includes('class="menu"') || html.includes('id="updBody"');
    if (menu) html = html.replace('</h1>','</h1><div id="studio"></div>');
    const result = show.call(this,html,cls,id);
    const studio = menu && document.getElementById('studio');
    if (!studio) return result;
    const en = document.documentElement.lang === 'en';
    const names = en ? ['Soft paint','Chrome','Glass & interior','Realism'] : ['Мягкая окраска','Хром','Стекло и салон','Реализм'];
    const choices = document.createElement('div');
    choices.style.cssText = 'display:flex;gap:5px;flex-wrap:wrap;margin:10px 0';
    const preview = canvas(1060,196);
    preview.style.cssText = 'display:block;width:100%;background:#24272a;border-radius:6px';
    function refresh() {
      cache.clear();
      patterns.clear();
      const ctx = preview.getContext('2d');
      ctx.clearRect(0,0,1060,196);
      [0,2,4].forEach((index,i) => {
        const model = models[index];
        ctx.save();
        ctx.translate(178+i*352,98);
        ctx.scale(-62,-62);
        R.drawCarTop(ctx,{model,seed:1,color:swatches[index],detail:1},{noShadow:true});
        ctx.restore();
      });
    }
    for (const [i,name] of names.entries()) {
      const button = document.createElement('button');
      button.className = 'btn sm' + (i+1===style ? ' pri' : '');
      button.textContent = name;
      button.onclick = () => {
        style = i+1;
        try { localStorage.setItem(key,String(style)); } catch {}
        for (const sibling of choices.children) sibling.classList.toggle('pri',sibling===button);
        cache.clear();
        patterns.clear();
        sheet.src = 'art/cars-'+style+'.png';
      };
      choices.append(button);
    }
    studio.append(choices,preview);
    sheet.onload = refresh;
    if (sheet.naturalWidth) refresh();
    return result;
  };
})(globalThis.WW);
