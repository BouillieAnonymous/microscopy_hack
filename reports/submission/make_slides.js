const pptxgen=require('pptxgenjs');
const pres=new pptxgen(); pres.layout='LAYOUT_16x9';
pres.title='3.5 potential mapping';
const NAVY='14213D', TEAL='0E7C86', AMBER='F2A541', INK='1B1B1B', MUTE='5C6670', BG='FFFFFF', ICE='E8F1F2';
const HF='Cambria', BF='Calibri';
const title=(s,t,dark)=>s.addText(t,{x:0.5,y:0.3,w:9,h:0.7,fontFace:HF,fontSize:30,bold:true,color:dark?'FFFFFF':NAVY,isTextBox:true,margin:0});
const txt=(s,t,o)=>s.addText(t,Object.assign({fontFace:BF,fontSize:15,color:INK,isTextBox:true,margin:0,valign:'top'},o));
const img=(s,f,x,y,w,ar)=>s.addImage({path:f,x,y,w,h:w/ar});
// 1 title
let s=pres.addSlide(); s.background={color:NAVY};
s.addText('Fast, self-calibrated 3D tip–sample potential mapping',{x:0.5,y:1.0,w:9,h:1.2,fontFace:HF,fontSize:34,bold:true,color:'FFFFFF',isTextBox:true,margin:0});
txt(s,'ML for Microscopy Hackathon 3 · Challenge 3.5 · TipVoxel dynamic AFM twin',{x:0.5,y:2.25,w:9,h:0.4,color:'CADCFC',fontSize:16});
s.addText([{text:'0.58 meV',options:{fontSize:54,bold:true,color:AMBER}},{text:'  potential error in 25.6 s   (classic: 2.87 meV)',options:{fontSize:18,color:'FFFFFF'}}],{x:0.5,y:3.2,w:9,h:0.9,fontFace:BF,isTextBox:true,margin:0});
txt(s,'[TEAM NAME] · [MEMBERS]',{x:0.5,y:4.8,w:9,h:0.4,color:'CADCFC',fontSize:14});
s.addNotes("We reconstruct the full 3D tip–sample potential of a CoPc molecule from a dynamic AFM simulator, using about 25 seconds of measurement, with error bars and an apex–bulk split. Our error is 0.58 meV, five times lower than a classic grid scan.");
// 2 challenge
s=pres.addSlide(); s.background={color:BG}; title(s,'The challenge');
txt(s,[{text:'Goal: ',options:{bold:true}},{text:'U(x, y, z) on 200×200×3001 voxels from frequency shift Δf and tunnelling current I',options:{breakLine:true}},
 {text:'Budget: ',options:{bold:true}},{text:'~25 s of simulated dwell → we can read <0.01 % of voxels',options:{breakLine:true}},
 {text:'Real instrument effects: ',options:{bold:true}},{text:'cantilever/PLL ring-down, slow Z stage, drift, read noise',options:{breakLine:true}},
 {text:'Also required: ',options:{bold:true}},{text:'statistical confidence, tip apex vs bulk tip'}],{x:0.5,y:1.3,w:4.6,h:3.5,paraSpaceAfter:12});
img(s,'p_c.png',5.4,1.2,4.1,575/520);
txt(s,'Reconstructed U at z = 0 (meV)',{x:5.4,y:4.95,w:4.1,h:0.3,fontSize:11,color:MUTE});
s.addNotes("The field has 120 million voxels but we can afford to read only a few thousand points, on a simulator that rings, lags and drifts like a real microscope. We also have to say how sure we are, and which part of the interaction comes from the tip apex.");
// 3 pipeline
s=pres.addSlide(); s.background={color:ICE}; title(s,'One experiment, seven steps');
const steps=[['Current prescan','0.4 s, lag-free'],['ln I(z) calibration','current as a ruler'],['Short-dwell Δf scan','3 reads → equilibrium'],['Drift gauge','re-read current'],['Height-aware GP','fill each layer'],['Corrected inversion','Δf → F → U'],['Apex/bulk + band','95 %, no truth used']];
steps.forEach((p,i)=>{const col=i%4,row=Math.floor(i/4);const x=0.5+col*2.3,y=1.35+row*1.85;
 s.addShape(pres.shapes.ROUNDED_RECTANGLE,{x,y,w:2.05,h:1.5,fill:{color:'FFFFFF'},line:{color:'C9D6DA',width:1},rectRadius:0.12,shadow:{type:'outer',color:'000000',opacity:0.12,blur:4,offset:2,angle:90}});
 s.addShape(pres.shapes.OVAL,{x:x+0.15,y:y+0.15,w:0.45,h:0.45,fill:{color:i<4?TEAL:NAVY},line:{color:i<4?TEAL:NAVY}});
 s.addText(String(i+1),{x:x+0.15,y:y+0.15,w:0.45,h:0.45,fontFace:BF,fontSize:16,bold:true,color:'FFFFFF',align:'center',valign:'middle',isTextBox:true,margin:0});
 txt(s,p[0],{x:x+0.15,y:y+0.7,w:1.8,h:0.4,fontSize:14,bold:true,color:NAVY});
 txt(s,p[1],{x:x+0.15,y:y+1.05,w:1.8,h:0.35,fontSize:12,color:MUTE});});
txt(s,[{text:'python pipeline.py',options:{breakLine:true}},{text:'  --budget 25.6',options:{breakLine:true}},{text:'  --grid 16 32'}],{x:7.45,y:3.55,w:2.2,h:1.0,fontFace:'Courier New',fontSize:12,color:NAVY});
s.addNotes("Everything runs as one command. A fast current prescan and a current-height calibration, a short-dwell frequency-shift scan, a drift check, a height-aware Gaussian process, a corrected inversion to potential, and finally the apex-bulk split and confidence band.");
// 4 speed
s=pres.addSlide(); s.background={color:BG}; title(s,'Faster: read short, model the dynamics');
s.addChart(pres.charts.BAR,[{name:'RMSE',labels:['classic 25.6 s','ours 12.8 s','ours 25.6 s','ours + drift + noise'],values:[2.87,0.85,0.58,0.76]}],
 {x:0.4,y:1.2,w:5.2,h:3.9,barDir:'col',chartColors:['9AA4AD','5DA9B0',TEAL,AMBER],showValue:true,dataLabelPosition:'outEnd',dataLabelFormatCode:'0.00',dataLabelFontFace:'+mn-lt',dataLabelFontSize:12,
  catAxisLabelFontFace:'+mn-lt',valAxisLabelFontFace:'+mn-lt',catAxisLabelFontSize:11,valAxisLabelFontSize:10,catAxisLabelColor:MUTE,valAxisLabelColor:MUTE,
  valGridLine:{color:'E3E7EA',size:0.5},catGridLine:{style:'none'},showLegend:false,showTitle:true,title:'Potential RMSE (meV)',titleFontSize:13,titleColor:INK,titleFontFace:'+mn-lt',varyColors:true});
txt(s,[{text:'Transient inversion',options:{bold:true,color:NAVY,breakLine:true}},{text:'3 reads in ~3 ms recover the settled Δf: point error −85 %',options:{breakLine:true}},
 {text:'Wait only at layer changes',options:{bold:true,color:NAVY,breakLine:true}},{text:'15 waits, 1.6 s → 8× more sites',options:{breakLine:true}},
 {text:'Height-aware GP',options:{bold:true,color:NAVY,breakLine:true}},{text:'far from the surface one point speaks for a wider area: −10–30 %'}],{x:5.9,y:1.3,w:3.7,h:3.8,fontSize:14,paraSpaceAfter:6});
s.addNotes("Speed comes from physics. Instead of waiting for the cantilever to settle, we read three times in a few milliseconds and solve its equations for the settled value. We only wait when the Z stage moves between layers, so the saved time buys eight times more points. And the Gaussian process knows that far from the surface a single point represents a wider area.");
// 5 current
s=pres.addSlide(); s.background={color:BG}; title(s,'Tunnelling current: a ruler and a locator');
txt(s,'Ruler: 0.26 Å drift inflates error 10×; current gauge restores it',{x:0.5,y:5.05,w:4.4,h:0.4,fontSize:11,color:MUTE});
img(s,'p_f.png',0.5,1.15,3.2,560/610);
img(s,'p_d.png',5.1,1.2,3.9,550/520);
txt(s,'Locator: lowest current = bare substrate → bulk removed → apex part',{x:5.1,y:4.95,w:4.5,h:0.5,fontSize:11,color:MUTE});
s.addNotes("The tunnelling current decays exponentially with distance and has no lag, so we use it twice. As a ruler, it measures how far the tip has drifted and corrects every height. As a locator, the lowest-current pixels show bare substrate; fitting the bulk-tip background there isolates the apex contribution, the molecule's cross, with about one meV error on a synthetic test.");
// 6 trust
s=pres.addSlide(); s.background={color:BG}; title(s,'Trustworthy: honest error bars');
img(s,'p_e.png',0.3,1.15,5.3,985/610);
img(s,'p_g.png',6.1,1.15,3.4,640/610);
txt(s,'Data-only 95 % band: 100 % coverage in 14/14 tests (3 noise levels, 2 samples), ±3–5 meV',{x:0.3,y:4.6,w:5.5,h:0.6,fontSize:12,color:MUTE});
txt(s,'Inversion fix (synthetic truth): 10.8 → 0.0003 meV',{x:6.1,y:4.85,w:3.6,h:0.4,fontSize:12,color:MUTE});
s.addNotes("Our error band uses no ground truth: it accounts for correlated errors between layers and for interpolation in z, and it covered the true curve in all fourteen tests. On a synthetic sample with known truth we also found that the textbook inversion itself was the biggest error, and removed it with a forward-model correction.");
// 7 takeaways
s=pres.addSlide(); s.background={color:NAVY}; title(s,'Takeaways',true);
const tk=[['5×','lower potential error at the same 25 s budget'],['±3–5 meV','95 % confidence without ground truth'],['~1 meV','apex/bulk separation error (synthetic)']];
tk.forEach((t,i)=>{const x=0.5+i*3.05;s.addText(t[0],{x,y:1.4,w:2.8,h:0.9,fontFace:HF,fontSize:40,bold:true,color:AMBER,isTextBox:true,margin:0});
 txt(s,t[1],{x,y:2.35,w:2.7,h:0.8,color:'FFFFFF',fontSize:15});});
txt(s,'Limits: one real dataset + one synthetic; assumed noise model; constant drift. Tried and not adopted: active XY sampling, 3D GP, coarse-scan allocation.',{x:0.5,y:3.6,w:9,h:0.7,color:'CADCFC',fontSize:13});
txt(s,'Code, 87 tests and per-stage reports: [CODE LINK]',{x:0.5,y:4.6,w:9,h:0.4,color:'FFFFFF',fontSize:14});
s.addNotes("In short: five times lower error in the same time, honest 95% error bars without ground truth, and a physically grounded apex-bulk split. We also report what did not work. Code, tests and reports are linked below. Thank you.");
pres.writeFile({fileName:'video_slides.pptx'});
