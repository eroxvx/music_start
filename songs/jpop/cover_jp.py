import os,sys,time,shutil
R='/home/user/ace-step/ACE-Step-1.5'; sys.path.insert(0,R); os.chdir(R)
import torch; torch.set_num_threads(4)
from acestep.handler import AceStepHandler
from acestep.inference import GenerationParams,GenerationConfig,generate_music
O='/tmp/claude-0/s/231147824253/scratchpad/jpop'
t=time.time(); h=AceStepHandler()
_load=h._load_main_model_from_checkpoint
def load16(**k):
  h.dtype=torch.bfloat16
  return _load(**k)
h._load_main_model_from_checkpoint=load16
print(h.initialize_service(project_root=R,config_path='acestep-v15-turbo',device='cpu'),flush=True); print('LOAD',time.time()-t,flush=True)
LY="""[Intro]

[Verse]
白い息が 空に溶けて
君の声が 聞こえたよ

[Pre-Chorus]
走り出す この鼓動

[Chorus]
舞い上がれ
この街を照らして
ずっと ずっと
そばにいるよ
舞い上がれ
明日へと続く
君と 君と
歌いたい

[Outro]
"""
CAP="J-pop, energetic anime opening style pop rock, bright clear natural Japanese female vocal, emotional soaring chorus, driving drums, picked bass, electric guitars, piano, strings, polished studio recording"
for s in (1.0,):
  t=time.time()
  p=GenerationParams(task_type='cover',src_audio=O+'/guide.wav',caption=CAP,lyrics=LY,vocal_language='ja',bpm=150,keyscale='C Major',timesignature='4',inference_steps=8,shift=3.0,seed=1225,audio_cover_strength=s,thinking=False,use_cot_metas=False,use_cot_caption=False,use_cot_language=False)
  r=generate_music(h,None,p,GenerationConfig(batch_size=1,use_random_seed=False,seeds=[1225],audio_format='wav'),save_dir=O+'/ace')
  print('RESULT',s,r.success,r.error,time.time()-t,flush=True)
  if r.success: shutil.copy(r.audios[0]['path'],f'{O}/jpop_ai_{s}.wav')
