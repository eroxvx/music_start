import {writeFileSync} from 'node:fs';
const N=(bar,pitch,off,dur,velocity,x={})=>({bar:bar+Math.floor(off/4),pitch,start_beat:(bar-1)*4+off,duration_beats:dur,velocity,...x});
// one chord per bar
const T={C:['C2','G2','E3',['G3','C4','E4']],G:['G1','D2','B2',['G3','B3','D4']],GB:['B1','G2','D3',['G3','B3','D4']],Am:['A1','E2','C3',['A3','C4','E4']],F:['F1','C2','A2',['A3','C4','F4']],Em:['E2','B2','G3',['G3','B3','E4']],Fm:['F1','C2','Ab2',['Ab3','C4','F4']]};
const ch='C GB Am F C GB Am F C G F G F G Em Am F G C C F Fm C C'.split(' ');
const intro=ch.slice(0,4);
const chords=[...intro,'C','GB','Am','F','C','G','F','G','F','G','Em','Am','F','G','C','C','F','Fm','C','C'];
const lh=[],rh=[],str=[],bass=[],bell=[],dr=[],ped=[];
chords.forEach((c,i)=>{const b=i+1,[r,f,t,tri]=T[c],cho=b>=13&&b<=20,last=b==24;
 ped.push({beat:i*4+.05,value:0},{beat:i*4+.2,value:1});
 if(last){lh.push(N(b,['C2','G2'],0,4,.4));rh.push(N(b,['E4','G4','C5'],0,4,.36));return;}
 lh.push(N(b,r,0,4,cho?.6:.5),N(b,f,1,1,.38),N(b,t,2,1,.42),N(b,f,3,1,.36));
 if(b>4&&b<=20) (cho?[0,1,2,3]:[0,2]).forEach(o=>rh.push(N(b,tri,o,cho?.9:1.9,(o%2?.36:.44)+(cho?.06:0))));
 if(b>20) rh.push(N(b,tri,0,3.8,.38));
 if(b>=9) str.push(N(b,tri,0,3.95,.55));
 if(cho) bass.push(N(b,{F:'F1',G:'G1',Em:'E1',Am:'A1',C:'C2'}[c],0,2.4,.7),N(b,{F:'F1',G:'G1',Em:'E1',Am:'A1',C:'C2'}[c],2.5,1.4,.58));
 if(cho){dr.push(N(b,'C2',0,.5,.65),N(b,'C2',2.5,.5,.5),N(b,'C#2',1,.5,.42),N(b,'C#2',3,.5,.45));for(let k=0;k<8;k++)dr.push(N(b,'F#2',k/2,.25,k%2?.22:.32));}
});
dr.push(N(13,'C#3',0,2,.4)); 
[['G5',0,1.5],['E5',1.5,.5],['D5',2,1],['C5',3,1],['D5',4,3],['G4',7,1],['C5',8,1.5],['B4',9.5,.5],['A4',10,1],['E5',11,1],['C5',12,3]].forEach(([p,o,d])=>rh.push(N(1,p,o,d,.55)));
[[1,'G6'],[3,'E6'],[12,'D6'],[16,'C6'],[20,'G5'],[22,'C6'],[23,'G6']].forEach(([b,p])=>bell.push(N(b,p,2,2,.35)));
const v=[];const L=(bar,s)=>s.forEach(([w,p,o,d,vel,leg,x])=>v.push(N(bar,p,o,d,vel,{syllable:w,...(leg?{articulation:'legato'}:{}),...x})));
L(5,[['하','E4',.5,.5,.55],['얀','G4',1,1,.6],['누','C5',2,1,.68],['니','B4',3,1,.62],['내','G4',4,1,.58],['려','A4',5,1,.62],['와','B4',6,1.5,.6]]);
L(7,[['조','E4',.5,.5,.55],['용','A4',1,1,.6],['하','C5',2,1,.68],['니','B4',3,1,.6],['거','C5',4,1,.65],['리','B4',5,1,.58],['에','A4',6,1.5,.55,1]]);
L(9,[['너','E4',.5,.5,.58],['에','G4',1,1,.62,1],['노','C5',2,1,.7],['래','D5',3,1,.72],['들','D5',4,1,.7],['리','C5',5,1,.64],['면','B4',6,1.5,.62]]);
L(11,[['나','A4',.5,.5,.6],['는','C5',1,1,.65],['멈','C5',2,1,.68],['춰','A4',3,1,.65],['서','B4',4,1,.68],['인','C5',5,1,.72,1],['네','D5',6,1.4,.75]]);
L(13,[['바','C5',0,1,.75],['라','D5',1,1,.78],['마','E5',2,1.9,.84],['부','D5',4,1,.76],['러','B4',5,1,.72],['라','D5',6,1.5,.78]]);
L(15,[['내','G4',0,1,.7],['마','B4',1,1,.74],['음','B4',2,1,.7,1],['모','D5',3,1,.78],['두','C5',4,.5,.74],['나','C5',4.5,.5,.76],['라','D5',5,1,.8],['가','E5',6,1.5,.84]]);
L(17,[['너','C5',0,.5,.78],['에','C5',.5,.5,.76,1],['게','D5',1,1,.8],['다','E5',2,1.5,.86],['을','D5',3.5,.5,.76,1],['때','D5',4,1,.82],['까','G5',5,1,.9],['지','D5',6,1.4,.76]]);
L(19,[['나','E5',0,1,.82],['노','D5',1,1,.76],['래','C5',2,1,.72],['하','D5',3,1,.74],['네','C5',4,3,.68]]);
L(21,[['m','A4',0,2,.5],['m','C5',2,2,.52,1],['m','Ab4',4,3.4,.48,1],['m','G4',8,5,.44]]);
const S={title:'첫눈',bpm:80,time_signature:'4/4',style:'model',reverb:.3,length_beats:96,master_volume:.75,
 tempo_changes:[{beat:84,bpm:80},{beat:94,bpm:60,ramp:true}],pedals:{sustain:ped},tracks:[
 {name:'vocal',instrument:'voice',voice:'clear_female',volume:.95,pan:0,row:'front',dynamics:[{beat:0,level:'mf'},{beat:46,level:'mf'},{beat:48,level:'f'},{beat:78,level:'f'},{beat:80,level:'mf'},{beat:92,level:'p'}],notes:v},
 {name:'piano right',instrument:'piano',volume:.6,pan:.15,notes:rh},{name:'piano left',instrument:'piano',volume:.6,pan:-.1,notes:lh},
 {name:'strings',instrument:'string_section',volume:.45,dynamics:[{beat:32,level:'pp'},{beat:48,level:'mf'},{beat:78,level:'mf'},{beat:84,level:'p'},{beat:92,level:'pp'}],notes:str},
 {name:'bass',instrument:'bass_guitar',volume:.6,notes:bass},{name:'bell',instrument:'bell',volume:.3,pan:.35,notes:bell},{name:'drums',instrument:'drum_kit',volume:.5,notes:dr}]};
writeFileSync(process.argv[2],JSON.stringify(S,null,1));
