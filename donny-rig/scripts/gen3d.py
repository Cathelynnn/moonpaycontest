import shutil, json, sys
from gradio_client import Client, handle_file
c = Client('https://tencent-hunyuan3d-2mv.hf.space', verbose=False)
d = '/tmp/claude-0/s/212992561713/scratchpad/gen/'
r = c.predict(None, None, handle_file(d+'front.png'), None, None, None,
              30, 5.0, 1234, 384, True, 8000, False, api_name='/shape_generation')
print(r)
r=list(r); r[0]=r[0]['value'] if isinstance(r[0],dict) else r[0]
shutil.copy(r[0], d+'shape.glb'); print(r[2])
print('done')
