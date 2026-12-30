import {writeFileSync} from 'node:fs';
const D=process.argv[2];
const N=(bar,pitch,off,dur,velocity,x={})=>({bar:bar+Math.floor(off/4+1e-9),pitch,start_beat:(bar-1)*4+off,duration_beats:dur,velocity,...x});
const ch=['F','G','Em','Am', 'C','GB','Am','Em','F','C','Dm','G', 'Dm','Em','F','G',
 'F','G','Em','Am','Dm','G','C','C','F','G','E','Am','Dm','G','C','C', 'F','G','C','C'];
const T={C:['C2',['C3','G3'],['G3','C4','E4']],G:['G1',['G2','D3'],['G3','B3','D4']],GB:['B1',['G2','D3'],['G3','B3','D4']],Am:['A1',['A2','E3'],['A3','C4','E4']],Em:['E1',['E2','B2'],['G3','B3','E4']],F:['F1',['F2','C3'],['A3','C4','F4']],Dm:['D2',['D3','A3'],['A3','D4','F4']],E:['E1',['E2','B2'],['G#3','B3','E4']]};
const bs=[],gt=[],pn=[],st=[],dr=[],ld=[];
ch.forEach((c,i)=>{const b=i+1,[r,pw,tri]=T[c],last=b==36,verse=b>=5&&b<=12,pre=b>=13&&b<=16,full=!verse&&!pre;
 if(last){bs.push(N(b,r,0,3,.8));gt.push(N(b,pw,0,3,.7));pn.push(N(b,tri,0,3,.6));st.push(N(b,tri,0,3,.5));dr.push(N(b,'C2',0,.5,.9),N(b,'C#3',0,3,.7));return;}
 for(let k=0;k<8;k++) bs.push(N(b,r,k/2,.46,k%2?.7:.85));
 if(full){[[0,1.4],[1.5,1.4],[3,.9]].forEach(([o,d])=>gt.push(N(b,pw,o,d,.75,{addons:{'guitar.drive':.55}})));st.push(N(b,tri,0,3.9,.6));}
 else for(let k=0;k<8;k++) gt.push(N(b,pw[0],k/2,.4,k%2?.5:.62,{addons:{'guitar.drive':.35,'guitar.palm_mute':.7}}));
 [[0,1.3],[1.5,1.3],[3,.9]].forEach(([o,d])=>pn.push(N(b,tri,o,d,full?.62:.5)));
 if(pre) st.push(N(b,tri,0,3.9,.5));
 const K=full?[0,1.5,2,2.5]:[0,2.5]; K.forEach(o=>dr.push(N(b,'C2',o,.4,o%1?.72:.9)));
 if(b==16||b==24){dr.push(N(b,'D2',1,.4,.85));['D3','D3','C3','C3','A2','A2','F2','F2'].forEach((p,k)=>dr.push(N(b,p,2+k/4,.25,.6+k*.04)));}
 else dr.push(N(b,'D2',1,.4,.85),N(b,'D2',3,.4,.88));
 for(let k=0;k<8;k++) if(!((b==16||b==24)&&k>3)) dr.push(N(b,(full&&k==7)?'A#2':'F#2',k/2,.25,k%2?.38:.52));
 if([1,5,13,17,25,33].includes(b)) dr.push(N(b,'C#3',0,2,.7));
});
const seq=(bar,s)=>{let o=0;const r=[];for(const [w,p,d,g] of s){if(p)r.push([w,p,bar,o,d*(g||1)]);o+=d;}return r;};
const riff=b=>seq(b,[['','C5',1.5],['','A4',.5],['','C5',1],['','E5',1],['','D5',1.5],['','B4',.5],['','D5',1],['','G5',1]]);
[...riff(1),...seq(3,[['','E5',1.5],['','D5',.5],['','B4',1],['','G4',1],['','A4',3.5]]),...riff(33),...seq(35,[['','E5',2],['','D5',2],['','C5',3]])].forEach(([,p,b,o,d])=>ld.push(N(b,p,o,d*.95,.75,{addons:{'guitar.drive':.6}})));
const R=d=>['',null,d];const v=[];
const L=(bar,vel,s)=>seq(bar,s).forEach(([w,p,b,o,d])=>v.push(N(b,p,o,d,vel+(p>='E5'&&p[1]=='5'?.05:0),{syllable:w,...(/^[aiueo]$/.test(w)?{articulation:'legato'}:{})})));
L(5,.65,[R(.5),['shi','G4',.5],['ro','G4',1],['i','A4',1],['i','G4',1],['ki','B4',1],['ga','G4',2]]);
L(7,.66,[R(.5),['so','A4',.5],['ra','C5',1],['ni','B4',1],['to','A4',1],['ke','G4',1],['te','B4',2]]);
L(9,.66,[R(.5),['ki','A4',.5],['mi','A4',1],['no','C5',1],['ko','C5',1],['e','G4',1],['ga','E4',2]]);
L(11,.68,[R(.5),['ki','F4',.5],['ko','A4',1],['e','A4',1],['ta','C5',1],['yo','B4',3]]);
L(13,.72,[['ha','A4',1],['shi','A4',1],['ri','C5',1],['da','D5',1],['su','B4',3]]);
L(15,.76,[['ko','C5',1],['no','C5',1],['ko','D5',1],['do','E5',1],['u','D5',3]]);
const hook=[['ma','A4',1],['i','C5',1],['a','D5',1],['ga','E5',1],['re','D5',3]];
L(17,.84,hook);
L(19,.82,[['ko','B4',.5],['no','B4',.5],['ma','D5',1],['chi','E5',1],['o','D5',.5],['te','B4',.5],['ra','C5',1],['shi','B4',1],['te','A4',1.5]]);
L(21,.86,[['zu','F5',1.5],['to','D5',2],R(.5),['zu','D5',1.5],['to','G5',2]]);
L(23,.82,[['so','E5',1],['ba','D5',1],['ni','C5',1],['i','C5',.5],['ru','D5',.5],['yo','C5',3]]);
L(25,.86,hook);
L(27,.84,[['a','B4',.5],['shi','B4',.5],['ta','D5',1],['e','E5',.5],['to','D5',.5],['chu','B4',1],['zu','C5',1],['ku','E5',2]]);
L(29,.88,[['ki','F5',.5],['mi','E5',.5],['to','D5',2],R(1),['ki','D5',.5],['mi','E5',.5],['to','G5',2]]);
L(31,.85,[['u','E5',1],['ta','D5',1],['i','C5',1],['ta','D5',1],['i','C5',3]]);
const mk=(voc)=>({title:'初雪',bpm:150,time_signature:'4/4',style:'model',reverb:.16,length_beats:144,master_volume:.75,tracks:[
 ...(voc?[{name:'vocal',instrument:'voice',voice:'kpop_girl_clear',volume:.85,pan:0,row:'front',notes:v}]:[]),
 {name:'lead guitar',instrument:'electric_guitar',volume:.55,pan:.1,notes:ld},
 {name:'rhythm guitar',instrument:'electric_guitar',volume:.42,pan:-.45,notes:gt},
 {name:'piano',instrument:'piano',volume:.42,pan:.4,notes:pn},
 {name:'strings',instrument:'string_section',volume:.32,dynamics:[{beat:0,level:'mf'},{beat:48,level:'p'},{beat:64,level:'f'}],notes:st},
 {name:'bass',instrument:'bass_guitar',volume:1,pan:0,addons:{'guitar.pick':.8},notes:bs},
 {name:'drums',instrument:'drum_kit',volume:1,notes:dr}]});
writeFileSync(D+'/guide.json',JSON.stringify(mk(1)));writeFileSync(D+'/backing.json',JSON.stringify(mk(0)));
