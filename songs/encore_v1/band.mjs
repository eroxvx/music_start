import {writeFileSync} from 'node:fs';
const D=process.argv[2];
// song bar b (1..62) sits at score bar b+1; score bar 1 is the pickup bar
const N=(b,pitch,off,dur,velocity,x={})=>({bar:b+1+Math.floor(off/4+1e-9),pitch,start_beat:b*4+off,duration_beats:dur,velocity:Math.min(1,velocity),...x});
const ch=('G G Em Em C D G G G G Em Em C D G G C D G G D Bm D D D G Am F D G Em Fs D G G G G G Em Em C D G G Am F D G Em Fs D G C C C G G G G G G G').split(' ');
const T={G:['G1',['G2','D3','G3'],['G3','B3','D4'],['G2','D3','G3','B3','D4','G4']],Em:['E1',['E2','B2','E3'],['G3','B3','E4'],['E2','B2','E3','G3','B3','E4']],C:['C2',['C3','G3','C4'],['G3','C4','E4'],['C3','E3','G3','C4','E4','G4']],D:['D2',['D3','A3','D4'],['F#3','A3','D4'],['D3','A3','D4','F#4']],Bm:['B1',['B2','F#3','B3'],['F#3','B3','D4'],['B2','F#3','B3','D4']],Am:['A1',['A2','E3','A3'],['A3','C4','E4'],['A2','E3','A3','C4','E4']],F:['F1',['F2','F3'],['F3','A3','D4'],['F2','F3','A3','D4']],Fs:['F#1',['D3','A3','D4'],['F#3','A3','D4'],['F#2','A3','D4','F#4']]};
const sec=b=>b<=8?'v1':b<=14?'v2':b<=18?'v3':b<=25?'pre':b<=36?'cho':b<=43?'brk':b<=61?'fin':'end';
const dr=[],bs=[],ac=[],eL=[],eR=[],ld=[],pn=[],lh=[],st=[],hi=[];
ch.forEach((c,i)=>{const b=i+1,[r,pw,tri,ag]=T[c],s=sec(b),big=s=='cho'||s=='fin';
 if(s=='end'){dr.push(N(b,'C2',0,1,.95),N(b,'C#3',0,4,.85));bs.push(N(b,r,0,4,.85));eL.push(N(b,pw,0,4,.8));eR.push(N(b,pw,0,4,.8));pn.push(N(b,['G3','D4','G4','B4'],0,4,.65));lh.push(N(b,['G1','G2'],0,4,.7));st.push(N(b,tri,0,4,.6));return;}
 // drums
 const H=(g,l)=>{for(let k=0;k<8;k++)dr.push(N(b,'F#2',k/2,.25,k%2?l:g));};
 if(s=='v2'){dr.push(N(b,'C2',0,.5,.5),N(b,'C#2',2,.5,.4));for(let k=0;k<4;k++)dr.push(N(b,'F#2',k,.25,.26));}
 if(s=='v3'){[0,2.5].forEach(o=>dr.push(N(b,'C2',o,.5,.7)));[1,3].forEach(o=>dr.push(N(b,'D2',o,.5,.6)));H(.42,.3);}
 if(s=='pre'&&b<25){[0,1.5,2.5].forEach(o=>dr.push(N(b,'C2',o,.5,.82)));[1,3].forEach(o=>dr.push(N(b,'D2',o,.5,.8)));H(.5,.36);}
 if(b==25||b==43){for(let k=0;k<16;k++)dr.push(N(b,k<8?'D2':['D3','D3','C3','C3','A2','A2','F2','F2'][k-8],k/4,.25,.35+k*.038));[0,1,2,3].forEach(o=>dr.push(N(b,'C2',o,.5,.8)));}
 if(big){const fill=b==34||b==53;[0,1.5,2,2.5,...(b%2?[]:[3.5])].forEach(o=>dr.push(N(b,'C2',o,.5,o%1?.82:.96)));dr.push(N(b,'D2',1,.5,.94));if(!fill)dr.push(N(b,'D2',3,.5,.97),N(b,'D2',1.75,.2,.25));else ['D2','D2','D3','C3','A2','F2'].forEach((p,k)=>dr.push(N(b,p,2.5+k/4,.25,.75+k*.04)));
  for(let k=0;k<8;k++)if(!(fill&&k>4))dr.push(N(b,k%2==0?'D#3':'F#2',k/2,.3,k%2?.35:.6));if([26,30,35,44,48,52,54,56,59].includes(b))dr.push(N(b,'C#3',0,3,.85));}
 // bass
 if(s=='v2'||(s=='brk'&&b>=41&&b<43))bs.push(N(b,r,0,3.8,.55));
 if(s=='v3')bs.push(N(b,r,0,2.3,.7),N(b,r,2.5,1.4,.65));
 if(s=='pre'||big||b==43)for(let k=0;k<8;k++)bs.push(N(b,r,k/2,.47,(big?.78:.68)+(k%2?0:.12)));
 // acoustic: picked in quiet parts, strummed in the choruses
 if(['v1','v2','v3','brk'].includes(s)){const L=ag.length,p=[0,2,L-1,L-2,1,L-2,L-1,2];p.forEach((q,k)=>ac.push(N(b,ag[Math.min(q,L-1)],k/2,1.2,k==0?.68:k==4?.56:.46,{addons:{'guitar.pick':.25}})));}
 else [[0,.62,1],[1,.5,1],[1.5,.4,0],[2.5,.42,0],[3,.55,1],[3.5,.4,0]].forEach(([o,v,dn])=>{const q=dn?ag:ag.slice(-4).reverse();q.forEach((p,k)=>ac.push(N(b,p,o+k*.03,.5,v)));});
 // electrics
 if(s=='pre')for(let k=0;k<8;k++){const m={addons:{'guitar.palm_mute':.8}};eL.push(N(b,pw,k/2,.4,k%4?.6:.76,m));if(b>=21)eR.push(N(b,pw,k/2,.4,k%4?.58:.74,m));}
 if(big){[[0,1.45],[1.5,.95],[2.5,1.45]].forEach(([o,d])=>{eL.push(N(b,pw,o,d,.82));});[[0,2.4],[2.5,1.45]].forEach(([o,d])=>eR.push(N(b,pw,o,d,.8)));}
 // keys
 if(s=='v1'||s=='brk'){pn.push(N(b,tri,0,3.8,.42));if(b%2==0)pn.push(N(b,{G:'D5',Em:'B4',C:'G4',D:'A4'}[c],2.5,1.4,.4));lh.push(N(b,r=='E1'?'E2':r,0,3.9,.42));}
 if(s=='v2'||s=='v3'){pn.push(N(b,tri,0,1.9,.46),N(b,tri,2,1.9,.4));}
 if(s=='pre')[0,1,2,3].forEach(o=>pn.push(N(b,tri,o,.95,.5+(b-19)*.012)));
 if(big)for(let k=0;k<8;k++)pn.push(N(b,k%2?tri.slice(0,2):[...tri,{G:'G4',Em:'G4',C:'G4',D:'A4',Am:'A4',F:'A4',Fs:'A4',Bm:'B4'}[c]],k/2,.48,k%2?.48:.66));
 if(b>=15&&s!='brk'||b>=41)st.push(N(b,tri,0,3.95,.6));
 if(big)hi.push(N(b,{G:'D5',Em:'B4',C:'G4',D:'A4',Am:'E5',F:'F5',Fs:'F#5'}[c],0,3.9,.6));
});
// pickup bar, and a guitar lead only where nobody sings
ac.push(N(0,'D3',2,1,.45),N(0,'G3',3,1,.45));
const lead=(b,s)=>{let o=0;for(const [p,d] of s){if(p)ld.push(N(b,p,o,d*.97,.8));o+=d;}};
lead(35,[['D5',.5],['E5',.5],['G5',1],['F#5',.5],['E5',.5],['D5',1]]);
lead(54,[['E5',1],['G5',1],['A5',.5],['G5',.5],['E5',1],['D5',.5],['E5',.5],['G5',2.5]]);
lead(59,[['B4',.5],['D5',.5],['G5',1],['F#5',.5],['D5',.5],['E5',1],['D5',.5],['B4',.5],['A4',.5],['B4',.5],['D5',2],['G5',1],['F#5',.5],['E5',.5],['D5',2]]);
const mk=(name,tracks,rev)=>writeFileSync(`${D}/s_${name}.json`,JSON.stringify({title:name,bpm:140,time_signature:'4/4',style:'model',reverb:rev,reverb_type:'room',humanize:.2,length_beats:252,master_volume:.6,tracks}));
const t=(name,instrument,volume,notes,x={})=>({name,instrument,volume,notes,...x});
mk('drums',[t('drums','drum_kit',.9,dr)],.12);
mk('bass',[t('bass','bass_guitar',.9,bs,{pan:0,addons:{'guitar.pick':.9}})],.03);
mk('gtr',[t('acoustic','acoustic_guitar',.6,ac,{pan:.25}),t('elec L','electric_guitar',.62,eL,{pan:-.75,addons:{'guitar.drive':.62,'guitar.pickup':1}}),t('elec R','electric_guitar',.6,eR,{pan:.75,addons:{'guitar.drive':.5,'guitar.pickup':.6}}),t('lead','electric_guitar',.7,ld,{pan:0,addons:{'guitar.drive':.55,'guitar.pickup':0}})],.14);
const ped=[];ch.forEach((c,i)=>ped.push({beat:(i+1)*4+.05,value:0},{beat:(i+1)*4+.2,value:1}));
mk('keys',[t('piano','piano',.7,pn,{pan:-.2}),t('piano low','piano',.6,lh,{pan:-.1}),t('strings','string_section',.5,st),t('high strings','violin',.4,hi,{pan:-.3})],.25);
const k=JSON.parse((await import('node:fs')).readFileSync(`${D}/s_keys.json`));k.pedals={sustain:ped};writeFileSync(`${D}/s_keys.json`,JSON.stringify(k));
