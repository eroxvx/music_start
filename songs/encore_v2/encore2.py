import os,sys,time,shutil
R='/home/user/ace-step/ACE-Step-1.5';sys.path.insert(0,R);os.chdir(R)
import torch;torch.set_num_threads(4)
from acestep.handler import AceStepHandler
from acestep.llm_inference import LLMHandler
from acestep.inference import GenerationParams,GenerationConfig,generate_music
O='/tmp/claude-0/s/231147824253/scratchpad/encore2'
h=AceStepHandler();_l=h._load_main_model_from_checkpoint
def l16(**k):
  h.dtype=torch.bfloat16;return _l(**k)
h._load_main_model_from_checkpoint=l16
print(h.initialize_service(project_root=R,config_path='acestep-v15-turbo',device='cpu')[1],flush=True)
m=LLMHandler();print('LM',m.initialize(checkpoint_dir=R+'/checkpoints',lm_model_path='acestep-5Hz-lm-1.7B',backend='pt',device='cpu',dtype=torch.bfloat16)[1],flush=True)
LY="""[Intro - high energy guitar riff]

[Verse 1 - driving, strong vocal]
傷だらけの手で 掴んだ夜が
まだ熱を持って 脈を打ってる
笑われたって 転んだって
この声だけは 奪えやしない

[Pre-Chorus - building energy]
違う道を 選んだ君も
同じ空を 睨んでた

[Chorus - explosive - powerful belting]
叫べ 叫べ 夜が明けるまで
燃え尽きたって 構わないから
もしも世界が 終わるなら
最後に君と 笑いたい

[Guitar Solo - high energy]

[Verse 2 - driving, strong vocal]
正しさなんて 誰も知らない
それでも前に 走るしかない

[Final Chorus - explosive - powerful belting]
叫べ 叫べ 声が枯れるまで
生まれ変わって また会えたなら
もしも世界が 変わるなら
今度は君と 歌いたい

[Outro - high energy]
"""
CAP="Fast driving Japanese anime opening rock, energetic from the very first bar, powerful raspy male tenor vocal, full-voice belting, high soaring chorus melody, urgent and desperate, minor key, relentless eighth-note drums, distorted electric guitars, driving bass, dry clear lead vocal up front, single lead vocalist, steady tempo, simple chord progression, polished studio production"
for i,s in enumerate((303,),1):
  t=time.time()
  p=GenerationParams(task_type='text2music',caption=CAP,lyrics=LY,vocal_language='ja',bpm=142,keyscale='G minor',timesignature='4',duration=105,inference_steps=8,shift=3.0,seed=s,thinking=True,use_cot_metas=False,use_cot_caption=False,use_cot_language=False)
  r=generate_music(h,m,p,GenerationConfig(batch_size=1,use_random_seed=False,seeds=[s],audio_format='wav'),save_dir=O+'/raw')
  print('RESULT',i,r.success,r.error,round(time.time()-t),flush=True)
  if r.success: shutil.copy(r.audios[0]['path'],f'{O}/take{i}.wav')
