"""Run from anywhere with Python 3 and Node on PATH. Does not publish."""
import sys,os,shutil,subprocess,hashlib
from pathlib import Path
os.chdir(Path(__file__).resolve().parent)
if not shutil.which('node'):sys.exit('Install Node.js 20 or later first.')
dist=Path('sites/bonmma/dist')
dist.mkdir(parents=True,exist_ok=True)
def run(*cmd):
 print('+',' '.join(cmd),flush=True)
 subprocess.run(cmd,check=True)
run(sys.executable,'ringside/build.py')
built=(dist/'index.html').read_bytes()
print('Build SHA256',hashlib.sha256(built).hexdigest())
if built!=Path('BonMMA-Dom.html').read_bytes():
 print('Build differs from the packaged demo. Expected only after edits.')
 if '--baseline' in sys.argv:sys.exit(1)
else: print('Exact match with packaged demo.')
run(sys.executable,'ringside/contact_test.py')
for name in ['looktest','physicstest','rigtest','extratest','subtest','hudtest','boardtest','scale-test','parrytest','striketest','ratingtest','decisiontest','clocktest','takedowntest','groundtest','finishertest','divetest','introtest','flowtest','punchtest','wintest','makertest','careertest','featurestest','onlinetest','pace-regression']:
 run('node','ringside/'+name+'.cjs')
print('All automated checks completed.')
