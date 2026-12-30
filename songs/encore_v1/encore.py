import os,sys,time,shutil
R='/home/user/ace-step/ACE-Step-1.5';sys.path.insert(0,R);os.chdir(R)
import torch;torch.set_num_threads(4)
from acestep.handler import AceStepHandler
from acestep.llm_inference import LLMHandler
from acestep.inference import GenerationParams,GenerationConfig,generate_music
O='/tmp/claude-0/s/231147824253/scratchpad/encore'
h=AceStepHandler();_l=h._load_main_model_from_checkpoint
def l16(**k):
  h.dtype=torch.bfloat16;return _l(**k)
h._load_main_model_from_checkpoint=l16
print(h.initialize_service(project_root=R,config_path='acestep-v15-turbo',device='cpu')[1],flush=True)
m=LLMHandler();print('LM',m.initialize(checkpoint_dir=R+'/checkpoints',lm_model_path='acestep-5Hz-lm-1.7B',backend='pt',device='cpu',dtype=torch.bfloat16)[1],flush=True)
LY="""[Intro]

[Verse 1 - intimate]
幕が下りた ステージの隅で
まだ鳴り止まない 鼓動を聞いた
間違いだらけの 台詞でも
君だけは 笑ってくれた

[Pre-Chorus - building energy]
すれ違ってた 日々の中で
同じ夜を 越えてきた

[Chorus - powerful - high energy]
さあ もう一度 灯りをつけて
声が枯れるまで 歌うから
終わりじゃないと 言ってくれ
拍手の向こうで 待っていて

[Verse 2]
ひとりで抱えた 傷跡も
いつか誰かの 光になる

[Final Chorus - explosive - powerful belting]
さあ もう一度 名前を呼んで
震える足で 立ち上がれ
終わりじゃないと 信じてる
幕が上がる その先で

[Outro]
"""
CAP="Emotional Japanese male vocal pop rock, passionate slightly husky natural tenor voice, heartfelt intimate verse, soaring belted chorus, dry clear lead vocal up front, single lead vocalist, steady tempo, simple diatonic chord progression, acoustic guitar, piano, driving band drums, bass, electric guitars, hopeful bittersweet anthem, polished studio production"
for i,s in enumerate((77,512),1):
  t=time.time()
  p=GenerationParams(task_type='text2music',caption=CAP,lyrics=LY,vocal_language='ja',bpm=140,keyscale='G major',timesignature='4',duration=110,inference_steps=8,shift=3.0,seed=s,thinking=True,use_cot_metas=False,use_cot_caption=False,use_cot_language=False)
  r=generate_music(h,m,p,GenerationConfig(batch_size=1,use_random_seed=False,seeds=[s],audio_format='wav'),save_dir=O+'/raw')
  print('RESULT',i,r.success,r.error,round(time.time()-t),flush=True)
  if r.success: shutil.copy(r.audios[0]['path'],f'{O}/take{i}.wav')
