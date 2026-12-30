import numpy as np
from faster_whisper import WhisperModel
m=WhisperModel('small',device='cpu',compute_type='int8',cpu_threads=3)
s,_=m.transcribe(np.load('voc16.npy'),language='ja',beam_size=5,condition_on_previous_text=False,vad_filter=False)
for q in s:print(round(q.start,1),round(q.end,1),q.text,round(q.avg_logprob,2),flush=True)
