const fs=require('fs');
const {Document,Packer,Paragraph,TextRun,ImageRun,AlignmentType,HeadingLevel,LevelFormat,Table,TableRow,TableCell,WidthType,BorderStyle,ShadingType}=require('docx');
const F="Arial";
const P=(runs,opt={})=>new Paragraph({spacing:{after:80},...opt,children:(Array.isArray(runs)?runs:[runs]).map(r=>typeof r==='string'?new TextRun({text:r,font:F,size:20}):r)});
const B=t=>new TextRun({text:t,font:F,size:20,bold:true});
const T=t=>new TextRun({text:t,font:F,size:20});
const H=t=>new Paragraph({heading:HeadingLevel.HEADING_1,children:[new TextRun({text:t})]});
const bullet=(runs)=>new Paragraph({numbering:{reference:"b",level:0},spacing:{after:40},children:(Array.isArray(runs)?runs:[runs]).map(r=>typeof r==='string'?T(r):r)});
const border={style:BorderStyle.SINGLE,size:4,color:"BBBBBB"};
const cell=(t,w,bold,fill)=>new TableCell({width:{size:w,type:WidthType.DXA},borders:{top:border,bottom:border,left:border,right:border},
  shading:fill?{fill,type:ShadingType.CLEAR,color:"auto"}:undefined,margins:{top:40,bottom:40,left:80,right:80},
  children:[new Paragraph({children:[new TextRun({text:t,font:F,size:18,bold})]})]});
const widths=[3000,2600,4426];
const rows=[["Requirement (challenge 3.5)","Classic baseline","This work"],
["Potential error, 25.6 s budget*","2.87 meV","0.58 meV (12.8 s: 0.85)"],
["Microscope dynamics","none (long dwell)","transient inversion, settled layer changes, Z-drift gauge (0.76 meV with drift + noise)"],
["Statistical confidence","none","data-only 95% whole-curve band, ±3–5 meV, 100% coverage in all 14 tests"],
["Apex vs bulk tip","corner median (37–87 meV err.)","current-selected background, ~1 meV err. (synthetic)"]];
const table=new Table({width:{size:10026,type:WidthType.DXA},columnWidths:widths,rows:rows.map((r,i)=>new TableRow({children:r.map((t,j)=>cell(t,widths[j],i==0,i==0?"DCE6F1":undefined))}))});
const img=new ImageRun({type:"png",data:fs.readFileSync("overview.png"),transformation:{width:660,height:372}});
const doc=new Document({
 styles:{default:{document:{run:{font:F,size:20}}},
  paragraphStyles:[{id:"Heading1",name:"Heading 1",basedOn:"Normal",next:"Normal",quickFormat:true,run:{font:F,size:24,bold:true,color:"1F4E79"},paragraph:{spacing:{before:140,after:60},keepNext:true,outlineLevel:0}}]},
 numbering:{config:[{reference:"b",levels:[{level:0,format:LevelFormat.BULLET,text:"•",alignment:AlignmentType.LEFT,style:{paragraph:{indent:{left:360,hanging:220}}}}]}]},
 sections:[{properties:{page:{size:{width:11906,height:16838},margin:{top:1000,bottom:1000,left:940,right:940}}},children:[
  new Paragraph({alignment:AlignmentType.CENTER,spacing:{after:40},children:[new TextRun({text:"Fast, self-calibrated 3D tip–sample potential mapping with a dynamic AFM twin",font:F,size:30,bold:true})]}),
  new Paragraph({alignment:AlignmentType.CENTER,spacing:{after:120},children:[new TextRun({text:"ML for Microscopy Hackathon 3 · Challenge 3.5 (Chemical Interaction Mapping, TipVoxel) · Team: [TEAM NAME] · [MEMBERS]",font:F,size:18,italics:true})]}),
  H("Problem"),
  P([T("Goal: reconstruct the quantitative tip–sample potential U(x,y,z) of a CoPc molecule from the TipVoxel simulator (frequency shift Δf and tunnelling current I, with cantilever/PLL/Z-scanner dynamics) in as little measurement time as possible, with statistical confidence, and separate the tip-apex from the bulk-tip contribution. The full field is 200×200×3001 voxels; we have ~25 s of simulated dwell time.")]),
  H("Method (one command: pipeline.py)"),
  bullet([B("Short-dwell transient inversion. "),T("Each site is read three times in ~3 ms; the cantilever/PLL equations recover the equilibrium Δf without waiting (point error −85%). Z-settling waits are planned only at the 15 layer changes (1.6 s). The saved time buys 8× more sites (16 quadratic layers × 512).")]),
  bullet([B("Height-aware Gaussian process. "),T("Per-layer GP; far from the surface the signal is smooth and noise-dominated, so the prior allows long lengths and large noise (a sample's lateral footprint grows with height). Z: PCHIP. Error −10–30% at no extra cost.")]),
  bullet([B("Corrected inversion. "),T("Sader–Jarvis underestimates fast-decaying forces (~4.5%) and ignores the Δf tail beyond 30 Å. We iterate F ← F + SJ(Δf − forward(F)) with the exact finite-amplitude forward model and add an exponential tail: inversion error on a synthetic sample with analytic truth 10.8 → 4.4 → 0.0003 meV (checked with an independent forward model).")]),
  bullet([B("Tunnelling current as gauge and marker. "),T("A 0.4 s current prescan is lag-free. (i) Per-site ln I(z) calibration + re-read gives the Z drift rate within 2% and corrects all heights. (ii) The lowest-current pixels are where the apex sees bare substrate: the bulk-tip background is fitted there (plane/quadratic by cross-validation) and subtracted.")]),
  bullet([B("Data-only confidence. "),T("95% whole-curve band from (a) cross-layer correlated Monte Carlo (LOO residuals reveal that far-field layer errors move together and add up in the integral), (b) a length floor ≥ z on degenerate far-field fits, (c) a Z-interpolation term (PCHIP vs linear). No reference data are used to build it.")]),
  H("Results"),
  table,
  new Paragraph({spacing:{before:40,after:60},children:[new TextRun({text:"* Potential RMSE on 451 held-out XY columns × 3001 heights vs dense reference inversion (2-px smoothed, see Findings). Single CoPc sample plus one synthetic sample; read-noise model 0.01–0.05 Hz.",font:F,size:16,italics:true})]}),
  H("Findings"),
  bullet([B("Irreducible floor in the original metric. "),T("The dense CoPc data carry pixel-scale texture that is correlated along z; integrated twice it alone contributes ~4.7 meV, so we score against a 2-px-smoothed reference and report both (raw: classic 5.59, ours 4.84 meV).")]),
  bullet([B("Apex vs bulk. "),T("Bulk tip ≈ 97% of U at z = 0 (−868 meV) and follows −847 meV·exp(−z/5.05 Å), not the 1/d law of a macroscopic sphere/cone. Apex part: ~26 meV rms with the molecular cross shape, decay ~1.0 Å; reconstructed within 1.7 meV of the dense data. On the synthetic sample the split is accurate to ~5%.")]),
  bullet([B("The biggest error is the textbook inversion, not the sampling. "),T("With both corrections the absolute CoPc potential at z = 0 should be ~35 meV (4%) deeper (pipeline.py --absolute).")]),
  bullet([B("Honest negatives. "),T("GP-driven active XY selection, 3D GP and coarse-scan point allocation did not beat the regular grid at short budgets. A scan-until-precision loop reaches a 4 meV target in 4–13 s (vs 25.6 s fixed); tighter targets are not yet reliable. Using current as a GP prior gave ±2%.")]),
  new Paragraph({alignment:AlignmentType.CENTER,spacing:{before:80},children:[img]}),
  new Paragraph({spacing:{after:80},children:[new TextRun({text:"Overview. (a) potential RMSE (smoothed reference) at fixed budgets; (b) 0.4 s current prescan; (c) reconstructed U at z = 0; (d) separated apex part; (e) reconstruction error of two test columns inside the data-only 95% band; (f) drift correction with the current gauge; (g) inversion error vs analytic truth on the synthetic sample.",font:F,size:16,italics:true})]}),
  H("Limitations & reproduction"),
  P([T("One real dataset, one synthetic; noise model assumed, not instrument-calibrated; constant drift only; current noise not modelled. Code, 87 unit tests and per-stage reports (reports/*/README.md) at [CODE LINK]. Run: "),new TextRun({text:"python pipeline.py --budget 25.6 --grid 16 32 --drift 0.01 --noise 0.01",font:"Consolas",size:18}),T(".")]),
 ]}]});
Packer.toBuffer(doc).then(b=>fs.writeFileSync("summary.docx",b));
