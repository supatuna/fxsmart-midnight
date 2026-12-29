from movie import *
count=14*25
out='../../docs/media/FXSmart-Midnight-Motion.mp4'
cmd=['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','1600x900','-r','25','-i','pipe:0','-an','-vf','scale=out_color_matrix=bt709,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:v','libx264','-crf','16','-threads','4','-preset','fast','-movflags','+faststart','-metadata','title=FXSmart Midnight • Thử nghiệm chuyển động',out]
ff=subprocess.Popen(cmd,stdin=subprocess.PIPE)
start=time.time()
try:
 for k in range(count):
  t=k/25.
  if k%50==0:print(k,count,round(time.time()-start,1),'sec',flush=True)
  ff.stdin.write(render(t))
finally:
 ff.stdin.close();assert ff.wait()==0
print('Done',time.time()-start)
