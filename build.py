import re,os
parts=[open(f).read() for f in ['data.js','world.js','sprites.js','audio.js','engine.js','minis.js','combat.js','levels.js','hs.js','col.js','pre.js','ptdata.js','tools.js','board.js','sims.js','lib.js','menu.js']]
js='{\n'+'\n'.join(parts)+'\n}'
sh=open('shell.html').read()
assert sh.count('/*GAME*/')==1
open('game.js','w').write(js)
os.makedirs('public',exist_ok=True);open('public/index.html','w').write(sh.replace('/*GAME*/',js))
print(len(open('public/index.html').read()))
