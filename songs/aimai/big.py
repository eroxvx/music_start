import os,sys,time,shutil
R='/home/user/ace-step/ACE-Step-1.5';sys.path.insert(0,R);os.chdir(R)
import torch;torch.set_num_threads(4)
from acestep.handler import AceStepHandler
from acestep.llm_inference import LLMHandler
from acestep.inference import GenerationParams,GenerationConfig,generate_music
O='/tmp/claude-0/s/231147824253/scratchpad/aimai2'
h=AceStepHandler();_l=h._load_main_model_from_checkpoint
def l16(**k):
  h.dtype=torch.bfloat16;return _l(**k)
h._load_main_model_from_checkpoint=l16
print(h.initialize_service(project_root=R,config_path='acestep-v15-turbo',device='cpu')[1],flush=True)
m=LLMHandler();print('LM',m.initialize(checkpoint_dir=R+'/checkpoints',lm_model_path='acestep-5Hz-lm-1.7B',backend='pt',device='cpu',dtype=torch.bfloat16)[1],flush=True)
LY="""[Intro - piano]

[Verse 1 - intimate]
好きかどうか 分からないまま
笑うたびに 遠くなるね
言えなかった 言葉だけが
白い息に 変わっていく

[Pre-Chorus - building energy]
近づくほど 見えなくなる
手を伸ばせば 消えそうで

[Chorus - powerful - high energy]
名前のない この気持ちは
雪のように 溶けていく
「またね」だけを 残したまま
君はどこへ 行くの

[Verse 2]
答えなんて いらないから
もう少しだけ そばにいて

[Build]
曖昧なまま 夜が明ける

[Final Chorus - explosive - powerful belting - stacked harmonies]
名前のない この気持ちを
空に向けて 叫んでる
「またね」じゃなく 「ここにいて」と
君に届くまで

[Outro - piano]
"""
CAP="Emotional Japanese pop rock ballad, female vocal, clear expressive trembling voice present from the first verse, piano-driven opening, building to a huge powerful chorus with full band, big punchy live drums, deep bass, wide distorted electric guitars, soaring string orchestra, stacked vocal harmonies, dramatic dynamics, loud modern polished studio production"
for i,s in enumerate((2024,88),1):
  t=time.time()
  p=GenerationParams(task_type='text2music',caption=CAP,lyrics=LY,vocal_language='ja',bpm=88,keyscale='A minor',timesignature='4',duration=120,inference_steps=8,shift=3.0,seed=s,thinking=True,use_cot_metas=False,use_cot_caption=False,use_cot_language=False)
  r=generate_music(h,m,p,GenerationConfig(batch_size=1,use_random_seed=False,seeds=[s],audio_format='wav'),save_dir=O+'/raw')
  print('RESULT',i,r.success,r.error,round(time.time()-t),flush=True)
  if r.success: shutil.copy(r.audios[0]['path'],f'{O}/take{i}.wav')
