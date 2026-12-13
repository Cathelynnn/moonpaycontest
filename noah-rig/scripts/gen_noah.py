import shutil, sys
from gradio_client import Client, handle_file
c = Client('https://tencent-hunyuan3d-2mv.hf.space', verbose=False)
d = '/tmp/claude-0/s/212992561713/scratchpad/noah/'
L, R = sys.argv[1], sys.argv[2]
r = c.predict(None, None, handle_file(d+'front.png'), handle_file(d+'back.png'), handle_file(d+L+'.png'), handle_file(d+R+'.png'),
              30, 5.0, 1234, 384, True, 8000, False, api_name='/shape_generation')
p = r[0]['value'] if isinstance(r[0], dict) else r[0]
shutil.copy(p, d+f'shape_{L}.glb'); print(r[2])
