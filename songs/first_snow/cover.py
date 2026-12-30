import os,sys,time,shutil
R='/home/user/ace-step/ACE-Step-1.5'; sys.path.insert(0,R); os.chdir(R)
import torch; torch.set_num_threads(4)
from acestep.handler import AceStepHandler
from acestep.inference import GenerationParams,GenerationConfig,generate_music
O='/tmp/claude-0/s/231147824253/scratchpad/mysong'
t=time.time(); h=AceStepHandler()
_load=h._load_main_model_from_checkpoint
def load16(**k):
  h.dtype=torch.bfloat16
  return _load(**k)
h._load_main_model_from_checkpoint=load16
print(h.initialize_service(project_root=R,config_path='acestep-v15-turbo',device='cpu'),flush=True); print('LOAD',time.time()-t,flush=True)
LY="""[Intro]

[Verse]
하얀 눈이 내려와
조용한 이 거리에
너의 노래 들리면
나는 멈춰 서 있네

[Chorus]
바람아 불어라
내 마음 모두 날아가
너에게 닿을 때까지
나 노래하네

[Outro]
"""
CAP="Korean winter ballad, warm natural human female vocal, intimate and breathy verse, soaring emotional chorus, clear Korean diction, soft grand piano, lush string section, gentle bass and brushed drums, polished studio recording"
for s in (0.8,0.5):
  t=time.time()
  p=GenerationParams(task_type='cover',src_audio=O+'/first_snow_v2.wav',caption=CAP,lyrics=LY,vocal_language='ko',bpm=80,keyscale='C Major',timesignature='4',inference_steps=8,shift=3.0,seed=1225,audio_cover_strength=s,thinking=False,use_cot_metas=False,use_cot_caption=False,use_cot_language=False)
  r=generate_music(h,None,p,GenerationConfig(batch_size=1,use_random_seed=False,seeds=[1225],audio_format='wav'),save_dir=O+'/ace')
  print('RESULT',s,r.success,r.error,time.time()-t,flush=True)
  if r.success: shutil.copy(r.audios[0]['path'],f'{O}/first_snow_ai_{s}.wav')
