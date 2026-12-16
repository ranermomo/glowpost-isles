/* SPDX-License-Identifier: MIT — Original vector illustration tools for Glowpost Isles. */
'use strict';
window.Art = (() => {
  const ink = '#214e50';
  const path = (d, fill, stroke = ink, width = 2, extra = '') => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
  const ellipse = (x,y,rx,ry,fill,stroke='none',width=2) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
  const circle = (x,y,r,fill,stroke='none',width=2) => ellipse(x,y,r,r,fill,stroke,width);
  const rect = (x,y,w,h,r,fill,stroke=ink,width=2,extra='') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" ${extra}/>`;
  const line = (x,y,a,b,color=ink,width=2,extra='') => `<path d="M${x} ${y}L${a} ${b}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" ${extra}/>`;
  const group = (x,y,content,scale=1,angle=0) => `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})">${content}</g>`;
  const star = (x,y,size=5,color='#f5d68e') => group(x,y,path(`M0 ${-size}Q0 0 ${size} 0Q0 0 0 ${size}Q0 0 ${-size} 0Q0 0 0 ${-size}`,color,'none'));
  const leaf = (x,y,size=15,angle=0,color='#79ac82') => group(x,y,path(`M0 0Q${-size} ${-size*1.2} 0 ${-size*2}Q${size} ${-size*1.2} 0 0`,color,ink,1.3)+line(0,0,0,-size*1.6,ink,1),1,angle);
  function plant(x,y,size=1,pot='#d88764',kind=0) {
    let s = '';
    if(kind===1) {
      s+=path('M0 -8V-65M0 -33Q-23 -33 -21 -52V-61M0 -43Q21 -42 20 -65', 'none','#68967b',9);
      s+=line(0,-10,0,-66,'#b4cb91',2);
    } else {
      s+=line(0,0,0,-57,ink,2);
      [[-2,-15,-48], [1,-25,48], [-1,-35,-40], [0,-45,20]].forEach(([a,b,c],i)=>{s+=leaf(a,b,12,c,i%2?'#a6c799':'#6c9d83');});
      if(kind===2) s+=flower(0,-62,8,'#edab88');
    }
    s+=path('M-16 -12H16L12 13Q0 20 -12 13Z',pot)+rect(-18,-15,36,8,3,'#f0bf8d');
    s+=line(-10,-1,-8,9,'#f4c6a2',2);
    return group(x,y,s,size);
  }
  function flower(x,y,r=7,color='#f0b284') {
    let s='';
    for(let i=0;i<5;i++){let a=i*Math.PI*2/5;s+=circle(Math.cos(a)*r*.8,Math.sin(a)*r*.8,r*.6,color,ink,1);}
    return group(x,y,s+circle(0,0,r*.35,'#ffe4a2',ink,1));
  }
  function lantern(x,y,size=1,lit=true) {
    return group(x,y,line(0,-22,0,-12)+`<g opacity=".18">${ellipse(0,3,23,29,lit?'#fbd38b':'#8cb2a3','none')}</g>`+rect(-10,-10,20,29,6,lit?'#f6c776':'#b4c8af')+line(0,-7,0,15,'#fff0b7',3)+rect(-7,-15,14,5,2,'#31575a')+rect(-6,19,12,4,1,'#31575a'),size);
  }
  function envelope(x,y,size=1,color='#f4dfb1',seal=true) {
    return group(x,y,rect(-16,-10,32,22,2,color)+path('M-15 -9L0 3L15 -9','none',ink,1.4)+path('M-15 11L-5 2M15 11L5 2','none',ink,1)+ (seal?circle(0,2,3,'#c96e57'):''),size);
  }
  function windowPane(x,y,w=34,h=43,lit=true) {
    return group(x,y,rect(0,0,w,h,w/2,lit?'#f8ce87':'#628e85')+rect(5,5,w-10,h-10,(w-10)/2,lit?'#ffe7af':'#a8c7ad',ink,1)+line(w/2,5,w/2,h-4)+line(4,h*.55,w-4,h*.55)+line(-3,h+3,w+3,h+3,ink,4));
  }
  function roof(x,y,w,h,color='#b86455') {
    let s=path(`M-10 0L${w/2} ${-h}L${w+10} 0Z`,color);
    for(let i=1;i<6;i++){
      const yy=-h+i*h/6,half=(i/6)*(w/2+10);s+=line(w/2-half,yy,w/2+half,yy,'#e59a77',1.5);
      for(let x=w/2-half+10;x<w/2+half-3;x+=20)s+=path(`M${x} ${yy}q-3 4 -1 ${h/6-2}`,'none','#874f47',.7);
    }
    s+=line(-10,0,w+10,0,'#f0b886',6);
    return group(x,y,s);
  }
  function cloud(x,y,s=1,color='#9ac1b1') {
    return group(x,y,path('M-47 8Q-53 -5 -34 -8Q-31 -29 -9 -24Q4 -44 25 -23Q44 -26 45 -7Q63 -4 57 8Z',color,'none'),s);
  }
  function bird(x,y,s=1,color='#f8e4b4') {
    return group(x,y,path('M-12 0Q-5 -10 0 0Q6 -10 12 0','none',color,2.5),s);
  }
  function cat(x,y,s=1,color='#e7b487',tail=true) {
    let shape=tail?path('M12 6Q35 3 26 -12Q20 -17 19 -10','none',color,7):'';
    shape+=ellipse(0,4,15,19,color,ink,1.5)+path('M-13 -9L-13 -26L-4 -20Q1 -23 6 -20L15 -27L14 -7Z',color,ink,1.5)+ellipse(1,-11,14,11,color,ink,1.5)+circle(-4,-12,1.5,ink)+circle(7,-12,1.5,ink)+path('M0 -6L3 -6L1.5 -4Z','#9a6555','none')+path('M-9 18L-3 18M5 18L11 18','none',ink,1.4);
    return group(x,y,shape,s);
  }
  function railing(x,y,w,posts=7) {
    let s=line(0,0,w,0,'#214e50',3)+line(0,15,w,15,'#376d66',2);
    for(let i=0;i<=posts;i++)s+=line(i*w/posts,-4,i*w/posts,28,'#214e50',3);
    return group(x,y,s);
  }
  function sky(seed=0,theme='night') {
    let s=rect(0,0,600,500,0,`url(#sky-${seed})`,'none');
    const stars=[[24,53,2],[90,28,3],[158,63,4],[214,25,2],[274,67,3],[318,25,4],[392,51,2],[482,25,2],[555,78,4],[572,31,2],[39,166,3],[529,178,2],[81,107,2],[431,99,2]];
    stars.forEach(([x,y,r],i)=>s+=i%3===0?star(x,y,r):circle(x,y,r*.5,'#e6dfaf'));
    s+=cloud(70,128,1.1,'#6b9a92')+cloud(488,123,.9,'#76a69b')+cloud(260,88,.5,'#79a799');
    s+=path('M0 246Q70 191 140 239T300 231T460 241T600 221V500H0Z','#6e9b8c','none');
    s+=path('M0 279Q65 231 146 270T290 264T460 273T600 257V500H0Z','#90af95','none');
    s+=path('M0 327Q137 301 287 325T600 322V500H0Z',`url(#water-${seed})`,'none');
    for(let i=0;i<23;i++){let x=(i*83+31)%580,y=351+(i*29)%138;s+=line(x,y,x+12+(i%4)*9,y,'#b7c5a5',1.5);}
    return s;
  }
  function island(x=300,y=406,w=246) {
    return ellipse(x,y+35,w,26,'#254f50','none')+path(`M${x-w} ${y-11}Q${x-w+22} ${y+35} ${x-w+80} ${y+41}Q${x} ${y+73} ${x+w-65} ${y+34}Q${x+w} ${y+22} ${x+w} ${y-11}Z`,'#537d69')+ellipse(x,y-10,w,43,'#aec293',ink,2)+ellipse(x,y-14,w-14,32,'#c5cc9e','none');
  }
  function definitions(id) {
    return `<defs><linearGradient id="sky-${id}" x2="0" y2="1"><stop stop-color="#193e49"/><stop offset="1" stop-color="#91b8a5"/></linearGradient><linearGradient id="water-${id}" x2="0" y2="1"><stop stop-color="#739e91"/><stop offset="1" stop-color="#2c6466"/></linearGradient><radialGradient id="glow-${id}"><stop stop-color="#ffe4a0" stop-opacity=".6"/><stop offset="1" stop-color="#ffe4a0" stop-opacity="0"/></radialGradient><pattern id="grain-${id}" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".55" fill="#fff7d9" opacity=".1"/><circle cx="5" cy="4" r=".4" fill="#143c42" opacity=".1"/></pattern></defs>`;
  }
  function finish(content,id) {
    return `<svg viewBox="0 0 600 500" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">${definitions(id)}${content}${rect(0,0,600,500,0,`url(#grain-${id})`,'none')}</svg>`;
  }
  return {ink,path,ellipse,circle,rect,line,group,star,leaf,plant,flower,lantern,envelope,windowPane,roof,cloud,bird,cat,railing,sky,island,finish};
})();
