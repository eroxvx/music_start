import {writeFileSync} from 'node:fs';
const D=process.argv[2],BPM=144.95,SP=60/BPM,T0=1.0596,OFF=T0-4*SP;
// measured eighth-note timing of the sung take (seconds -> ms), so the band follows it
const K=[[0,22],[4,21.8],[12,18.2],[20,14.5],[28,13],[36,10.9],[44,10.4],[52,7.7],[60,5.9],[64,1.6],[72,-3.5],[80,-1.1],[88,-1.5],[120,-1.5]];
const dev=t=>{t=Math.max(0,Math.min(119,t));let i=0;while(K[i+1][0]<t)i++;const[a,b]=[K[i],K[i+1]];return(a[1]+(b[1]-a[1])*(t-a[0])/(b[0]-a[0]))/1000;};
const N=(b,pitch,off,dur,velocity,x={})=>{let s=b*4+off;s+=dev(OFF+s*SP)/SP;return{bar:1+Math.floor(s/4),pitch,start_beat:+s.toFixed(4),duration_beats:dur,velocity:Math.min(1,velocity),...x};};
const H=`Dm F|Bb Gm|Bb Bb|Bb Gm|Eb Bb|Dm Gm|Gm Gm|Gm Gm|Eb F|F Bb|Bb Gm|Gm Gm|Eb Eb|Dm Bb|F F|Bb Eb|Eb F|Fs F|Dm Gm|Gm Gm|Eb Eb|BD Dm|Fs Fs|Gm Bb|Eb F|Gm Dm|Eb F|Gm Gm|Eb F|Gm Dm|Bb F|Gm Gm|Bb F|Bb Bb|Gm F|Gm Gm|Bb F|BD Bb|Gm Gm|Gm Cm|Bb Bb|F Bb|Bb Bb|Bb Gm|Eb BD|BD Dm|Fs Fs|Bb Bb|Eb F|Gm Dm|Eb F|Gm Gm|Eb F|Gm Dm|Eb F|Gm Gm|Gm Gm`.split('|').map(q=>q.trim().split(' '));
const T={Gm:['G1',['G2','D3','G3'],['G3','Bb3','D4'],'D5'],Bb:['Bb1',['Bb2','F3','Bb3'],['F3','Bb3','D4'],'D5'],Eb:['Eb2',['Eb3','Bb3','Eb4'],['G3','Bb3','Eb4'],'G5'],F:['F1',['F2','C3','F3'],['F3','A3','C4'],'F5'],Fs:['F1',['F2','C3','F3'],['F3','Bb3','C4'],'F5'],Dm:['D2',['D3','A3','D4'],['F3','A3','D4'],'F5'],BD:['D2',['Bb2','F3','Bb3'],['F3','Bb3','D4'],'F5'],Cm:['C2',['C3','G3','C4'],['G3','C4','Eb4'],'G5']};
const sec=b=>b<=2?'in':b<=12?'v':b<=16?'pre':b<=24?'cho':b<=32?'solo':b<=40?'v':b<=48?'cho':b<=56?'solo':'end';
const dr=[],bs=[],eL=[],eR=[],ld=[],pn=[],st=[],hi=[];
[2,2.5,3,3.25,3.5,3.75].forEach((o,k)=>dr.push(N(0,['D2','D2','D3','D3','A2','F2'][k],o,.25,.6+k*.07)));
H.forEach((h,i)=>{const b=i+1,s=sec(b);
 if(s=='end'){const c=T.Gm;dr.push(N(b,'C2',0,1,1),N(b,'C#3',0,4,.95),N(b,'D2',0,1,.9));bs.push(N(b,'G1',0,4,.95));eL.push(N(b,c[1],0,4,.9));eR.push(N(b,c[1],0,4,.9));pn.push(N(b,['G2','G3','Bb3','D4','G4'],0,4,.8));st.push(N(b,c[2],0,4,.7));return;}
 const big=s=='cho'||s=='solo',fill=[8,12,16,24,32,36,40,48,56].includes(b),half=[0,1].map(k=>T[h[k]]),same=h[0]==h[1];
 // drums: running eighths from bar 1
 [0,1.5,2,...(b%2?[3.5]:[2.5]),...(big?[.5]:[])].forEach(o=>dr.push(N(b,'C2',o,.5,o%2?.8:.97)));
 dr.push(N(b,'D2',1,.5,.96));if(!fill)dr.push(N(b,'D2',3,.5,.98),N(b,'D2',big?3.75:1.75,.2,.3));
 else ['D2','D2','D3','D3','C3','C3','A2','F2'].forEach((p,k)=>dr.push(N(b,p,2+k/4,.25,.7+k*.04)));
 for(let k=0;k<8;k++)if(!(fill&&k>3))dr.push(N(b,big?(k%2?'F#2':'D#3'):'F#2',k/2,.3,k%2?.42:.64));
 if([1,3,9,13,17,21,25,29,33,37,41,45,49,53].includes(b))dr.push(N(b,'C#3',0,3,.92));
 // bass eighths with an octave kick
 for(let k=0;k<8;k++){const r=half[k<4?0:1][0];bs.push(N(b,k%4==3&&big?r.replace(/\d/,d=>+d+1):r,k/2,.46,.8+(k%2?0:.14)));}
 // guitars
 half.forEach((c,j)=>{const o=j*2;
  if(s=='v'){[0,.5,1,1.5].forEach((q,k)=>eL.push(N(b,c[1],o+q,k?.4:.48,k?.7:.92,{addons:{'guitar.palm_mute':k?.75:0}})));eR.push(N(b,c[1],o,.95,.8),N(b,c[1],o+1.5,.45,.74));}
  else if(s=='pre'){for(let k=0;k<4;k++){eL.push(N(b,c[1],o+k/2,.45,.76+k*.04));eR.push(N(b,c[1],o+k/2,.42,.72+k*.04,{addons:{'guitar.palm_mute':.4}}));}}
  else{[[0,.95],[1,.45],[1.5,.47]].forEach(([q,d],k)=>eL.push(N(b,c[1],o+q,d,k?.82:.95)));eR.push(N(b,c[1],o,1.9,.9));}
  if(s!='v'){for(let k=0;k<4;k++)pn.push(N(b,k%2?c[2].slice(0,2):[...c[2],c[3].replace('5','4')],o+k/2,.46,k%2?.5:.72));}
  else pn.push(N(b,c[2],o,1.9,.55));
  if(!(same&&j))st.push(N(b,c[2],o,same?3.95:1.95,big||s=='pre'?.72:.5));
  if((big||s=='pre')&&!(same&&j))hi.push(N(b,c[3],o,same?3.9:1.92,.68));
 });
});
// lead guitar: opening riff answers and the two sung-free sections (own melody)
const lead=(b,s)=>{let o=0;for(const[p,d]of s){if(p)ld.push(N(b,p,o,d*.97,.88));o+=d;}};
const hook=[['G4',.5],['Bb4',.5],['D5',.75],['Eb5',.25],['F5',1],['Eb5',.5],['C5',.5],['D5',1],['Bb4',.5],['G4',.5],['A4',1],['D5',1]];
const hook2=[['G5',.5],['F5',.5],['Eb5',.5],['G5',.5],['A5',1],['F5',.5],['C5',.5],['D5',1.5],['Bb4',.5],['G4',2]];
const run=[['Bb4',.5],['Eb5',.5],['G5',.5],['Bb5',.5],['A5',.5],['G5',.5],['F5',.5],['C5',.5],['D5',.5],['G5',.5],['F5',.5],['D5',.5],['F5',.5],['E5',.25],['F5',.25],['D5',.5],['A4',.5]];
const last=[['D5',1],['F5',.5],['Bb5',.5],['A5',1],['C6',1],['Bb5',.5],['A5',.5],['G5',3]];
lead(25,hook);lead(27,hook2);lead(29,run);lead(31,last);lead(49,hook);lead(51,hook2);lead(53,run);lead(55,last);lead(57,[['G5',4]]);
const mk=(n,tracks,rev)=>writeFileSync(`${D}/s_${n}.json`,JSON.stringify({title:n,bpm:BPM,time_signature:'4/4',style:'model',reverb:rev,reverb_type:'room',humanize:.15,length_beats:233,master_volume:.6,tracks}));
const t=(name,instrument,volume,notes,x={})=>({name,instrument,volume,notes,...x});
mk('drums',[t('drums','drum_kit',.9,dr)],.1);mk('bass',[t('bass','bass_guitar',.9,bs,{addons:{'guitar.pick':1}})],.02);
mk('gtrL',[t('elec L','electric_guitar',.65,eL,{pan:-.8,addons:{'guitar.drive':.7,'guitar.pickup':1}})],.08);
mk('gtrR',[t('elec R','electric_guitar',.65,eR,{pan:.8,addons:{'guitar.drive':.62,'guitar.pickup':.8}})],.08);
mk('lead',[t('lead','electric_guitar',.7,ld,{addons:{'guitar.drive':.6,'guitar.pickup':.2}})],.2);
mk('keys',[t('piano','piano',.7,pn,{pan:-.2}),t('strings','string_section',.55,st),t('high strings','violin',.4,hi,{pan:.3})],.2);
