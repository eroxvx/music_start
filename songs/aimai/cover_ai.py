import os,sys,time,shutil
R='/home/user/ace-step/ACE-Step-1.5'; sys.path.insert(0,R); os.chdir(R)
import torch; torch.set_num_threads(4)
from acestep.handler import AceStepHandler
from acestep.inference import GenerationParams,GenerationConfig,generate_music
O='/tmp/claude-0/s/231147824253/scratchpad/aimai'
t=time.time(); h=AceStepHandler()
_load=h._load_main_model_from_checkpoint
def load16(**k):
  h.dtype=torch.bfloat16
  return _load(**k)
h._load_main_model_from_checkpoint=load16
print(h.initialize_service(project_root=R,config_path='acestep-v15-turbo',device='cpu'),flush=True); print('LOAD',time.time()-t,flush=True)
LY="""[Intro]

[Verse]
好きかどうか 分からないまま
笑うたびに 遠くなるね

[Chorus]
名前のない この気持ちは
雪のように 溶けていく
またねだけを 残して
君はどこへ 行くの

[Outro]
"""
CAP="Japanese melancholic mid-tempo ballad, intimate silky trembling natural female vocal, soft breathy verse, aching restrained chorus, wistful unresolved harmony, felt piano, cello and soft strings, light rimshot drums, polished studio recording"
for s in (1.0,):
  t=time.time()
  p=GenerationParams(task_type='cover',src_audio=O+'/guide.wav',caption=CAP,lyrics=LY,vocal_language='ja',bpm=76,keyscale='A minor',timesignature='4',inference_steps=8,shift=3.0,seed=1225,audio_cover_strength=s,thinking=False,use_cot_metas=False,use_cot_caption=False,use_cot_language=False)
  r=generate_music(h,None,p,GenerationConfig(batch_size=1,use_random_seed=False,seeds=[1225],audio_format='wav'),save_dir=O+'/ace')
  print('RESULT',s,r.success,r.error,time.time()-t,flush=True)
  if r.success: shutil.copy(r.audios[0]['path'],f'{O}/aimai_ai_{s}.wav')
