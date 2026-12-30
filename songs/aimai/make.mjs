import {writeFileSync} from 'node:fs';
const D=process.argv[2];
const N=(bar,pitch,off,dur,velocity,x={})=>({bar:bar+Math.floor(off/4+1e-9),pitch,start_beat:(bar-1)*4+off,duration_beats:dur,velocity,...x});
const T={F:['F1','C2','A2',['E3','A3','C4']],G:['G1','D2','B2',['D3','G3','B3']],Gs:['G1','D2','G2',['D3','G3','C4']],Em:['E2','B2','G3',['G3','B3','D4']],Am:['A1','E2','C3',['G3','C4','E4']],Dm:['D2','A2','F3',['F3','A3','C4']],C:['C2','G2','E3',['G3','D4','E4']],Es:['E2','B2','A3',['A3','B3','E4']]};
const ch=['F','Gs','F','G','Em','Am','Dm','Gs','C','Es','F','G','Em','Am','Dm','Em','F','Gs','F','Em','F','F'];
const lh=[],rh=[],st=[],ce=[],bs=[],dr=[],ped=[];
ch.forEach((c,i)=>{const b=i+1,[r,f,t,tri]=T[c],cho=b>=11&&b<=18;ped.push({beat:i*4+.05,value:0},{beat:i*4+.2,value:1});
 if(b==22){lh.push(N(b,['F1','C2'],0,4,.36));rh.push(N(b,['A3','C4','G4'],0,4,.32));return;}
 lh.push(N(b,r,0,4,cho?.56:.46),N(b,f,1,1,.34),N(b,t,2,1,.38),N(b,f,3,1,.32));
 if(cho) for(let k=0;k<8;k++) rh.push(N(b,tri[[0,1,2,1][k%4]],k/2,.9,k%4==0?.48:.36)); else rh.push(N(b,tri,0,1.9,.38),N(b,tri.slice(1),2.5,1.4,.3));
 if(cho||b>18) st.push(N(b,tri,0,3.95,.5));
 if(b>=7&&b<=20) ce.push(N(b,{F:'C3',G:'D3',Gs:'D3',Em:'B2',Am:'E3',Dm:'A2',C:'E3',Es:'B2'}[c],0,3.9,.5));
 if(cho){bs.push(N(b,r==='E2'?'E1':r,0,2.4,.7),N(b,r==='E2'?'E1':r,2.5,1.4,.55));dr.push(N(b,'C2',0,.5,.6),N(b,'C2',2.5,.5,.42),N(b,'C#2',1,.5,.4),N(b,'C#2',3,.5,.42));for(let k=0;k<8;k++)dr.push(N(b,'F#2',k/2,.25,k%2?.2:.3));}
});
[['E5',2,1],['D5',3,.5],['C5',3.5,2],['G5',6,1.8]].forEach(([p,o,d])=>rh.push(N(1,p,o,d,.45)));
const R=d=>['',null,d],v=[];
const L=(bar,vel,s)=>{let o=0;for(const [w,p,d] of s){if(p)v.push(N(bar,p,o,d,vel+(p=='E5'||p=='F5'?.06:0),{syllable:w,...(/^[aiueo]$/.test(w)?{articulation:'legato'}:{})}));o+=d;}};
L(3,.52,[R(1),['su','A4',.5],['ki','A4',.5],['ka','C5',1],['do','A4',.5],['u','G4',.5],['ka','G4',2.5]]);
L(5,.54,[R(.5),['wa','G4',.5],['ka','G4',.5],['ra','B4',.5],['na','D5',1],['i','B4',.5],['ma','B4',.5],['ma','C5',2.5]]);
L(7,.54,[R(1),['wa','F4',.5],['ra','A4',.5],['u','C5',1],['ta','A4',.5],['bi','F4',.5],['ni','G4',2.5]]);
L(9,.56,[R(1),['to','E4',.5],['o','G4',.5],['ku','D5',1],['na','E5',.5],['ru','D5',.5],['ne','B4',2.5]]);
L(11,.68,[['na','A4',.5],['ma','C5',.5],['e','E5',1],['no','C5',.5],['na','A4',.5],['i','C5',1],['ko','B4',.5],['no','B4',.5],['ki','D5',1],['mo','B4',.5],['chi','G4',.5],['wa','D5',.9]]);
L(13,.7,[['yu','B4',.5],['ki','D5',.5],['no','E5',1],['yo','D5',.5],['o','B4',.5],['ni','G4',1],['to','C5',.5],['ke','E5',.5],['te','C5',1],['i','E5',.5],['ku','A4',1]]);
L(15,.74,[['ma','A4',.5],['ta','D5',.5],['ne','F5',1],['da','E5',.5],['ke','D5',.5],['o','A4',1],['no','B4',.5],['ko','D5',.5],['shi','E5',1],['te','D5',1.5]]);
L(17,.66,[['ki','C5',.5],['mi','C5',.5],['wa','E5',1],['do','C5',.5],['ko','A4',.5],['e','C5',1],['i','D5',1],['ku','C5',1],['no','D5',1.8]]);
L(19,.46,[['m','A4',2],['m','G4',1.8]]);L(20,.44,[['m','B4',1],['m','G4',2.5]]);L(21,.4,[['m','A4',1.5],['m','G4',5]]);
const mk=voc=>({title:'曖昧',bpm:76,time_signature:'4/4',style:'model',reverb:.3,length_beats:88,master_volume:.75,pedals:{sustain:ped},tracks:[
 ...(voc?[{name:'vocal',instrument:'voice',voice:'clear_female',volume:.95,pan:0,row:'front',addons:{'voice.breath':.35},notes:v}]:[]),
 {name:'piano right',instrument:'piano',volume:.62,pan:.12,notes:rh},{name:'piano left',instrument:'piano',volume:.45,pan:-.1,notes:lh},
 {name:'strings',instrument:'string_section',volume:.4,dynamics:[{beat:40,level:'p'},{beat:56,level:'mf'},{beat:72,level:'p'},{beat:84,level:'pp'}],notes:st},
 {name:'cello',instrument:'cello',volume:.4,dynamics:[{beat:24,level:'p'},{beat:40,level:'mf'},{beat:72,level:'p'}],notes:ce},
 {name:'bass',instrument:'bass_guitar',volume:.9,notes:bs},{name:'drums',instrument:'drum_kit',volume:.9,notes:dr}]});
writeFileSync(D+'/guide.json',JSON.stringify(mk(1)));writeFileSync(D+'/backing.json',JSON.stringify(mk(0)));
