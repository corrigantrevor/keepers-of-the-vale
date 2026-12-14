import re
parts=[open(f).read() for f in ['data.js','world.js','sprites.js','audio.js','engine.js','minis.js','menu.js']]
js='{\n'+'\n'.join(parts)+'\n}'
sh=open('shell.html').read()
assert sh.count('/*GAME*/')==1
open('game.js','w').write(js)
open('index.html','w').write(sh.replace('/*GAME*/',js))
print(len(open('index.html').read()))
