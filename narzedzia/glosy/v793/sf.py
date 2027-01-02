import numpy as np, wave
class _S:
    @staticmethod
    def read(p):
        w=wave.open(p); d=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(np.float64)/32768; return d,w.getframerate()
    @staticmethod
    def write(p,x,sr,subtype=None):
        w=wave.open(p,'w'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((np.clip(x,-1,1)*32767).astype(np.int16).tobytes()); w.close()
sf=_S
