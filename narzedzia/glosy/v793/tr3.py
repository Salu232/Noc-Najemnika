# po kawałkach między ciszami (≤ ~20 s), żeby rozpoznawanie nie zgubiło środka
import sys,json,re,subprocess
import numpy as np
from faster_whisper import WhisperModel
m=WhisperModel('small',device='cpu',compute_type='int8',cpu_threads=1)
for n in sys.argv[1:]:
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'wav/{n}.wav','-f','f32le','-ac','1','-ar','16000','-'],capture_output=True).stdout,np.float32).copy(); dl=len(x)/16000
    log=subprocess.run(['ffmpeg','-nostats','-i',f'wav/{n}.wav','-af','silencedetect=n=-36dB:d=0.3','-f','null','-'],capture_output=True,text=True).stderr
    c=[(float(a)+float(b))/2 for a,b in zip(re.findall(r'silence_start: ([\d.]+)',log),re.findall(r'silence_end: ([\d.]+)',log))]
    gr=[0]; 
    for i,t in enumerate(c):
        nast=c[i+1] if i+1<len(c) else dl
        if nast-gr[-1]>5: gr.append(t)
    gr.append(dl); w=[]
    for a,b in zip(gr,gr[1:]):
        if b-a<0.4: continue
        seg,_=m.transcribe(x[int(a*16000):int(b*16000)],language='pl',word_timestamps=True,beam_size=5,condition_on_previous_text=False)
        w+=[(float(q.start)+a,float(q.end)+a,q.word.strip()) for s in seg for q in s.words]
    json.dump(w,open(f'slowa/{n}.json','w'),ensure_ascii=False); print(n,len(w),len(gr)-1,flush=True)
