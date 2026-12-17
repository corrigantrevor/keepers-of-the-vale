# Writes ptdata.js, the element table used by the Keeper's Toolkit.
# Needs the mendeleev package (pip install mendeleev==1.4.0). Run from the repo root: python3 tools/ptdata.py
# Sources (see README "Where the element numbers come from"): IUPAC/CIAAW atomic weights, Pauling
# electronegativity (CRC Handbook), covalent radii (Cordero et al. 2008), first ionization energies (NIST ASD).
import json,math,sqlite3,os,mendeleev
from mendeleev.fetch import fetch_table
t=fetch_table('elements')
db=os.path.join(os.path.dirname(mendeleev.__file__),'elements.db')
c=sqlite3.connect(db)
ie={};th={}  # mendeleev's is_theoretical flag is unreliable here (it marks hydrogen), so values from Z=104 on are marked calculated, as NIST lists them
for z,e,thr in c.execute("select atomic_number,ionization_energy,is_theoretical from ionizationenergies where ion_charge=0"):
    ie[z]=e;th[z]=thr
cat={1:'Nonmetal',2:'Noble gas',3:'Alkali metal',4:'Alkaline earth metal',5:'Metalloid',6:'Halogen',7:'Other metal',8:'Transition metal',9:'Lanthanide',10:'Actinide'}
SUP=str.maketrans('0123456789','⁰¹²³⁴⁵⁶⁷⁸⁹')
import re
def conf(s):
    return re.sub(r'(\d[spdf])(\d*)',lambda m:m.group(1)+(m.group(2) or '1').translate(SUP),s)
out=[]
for _,r in t.iterrows():
    z=int(r.atomic_number)
    w=r.atomic_weight;unc=r.atomic_weight_uncertainty
    rad=bool(r.is_radioactive)
    if rad and (unc is None or (isinstance(unc,float) and math.isnan(unc))) and abs(w-round(w))<1e-6:
        mass='['+str(int(round(w)))+']'
    else:
        mass=('%.4f'%w).rstrip('0').rstrip('.') if w<100 else ('%.3f'%w).rstrip('0').rstrip('.')
    g=None if (r.group_id!=r.group_id) else int(r.group_id)
    en=None if r.en_pauling!=r.en_pauling else round(float(r.en_pauling),2)
    cr=None if r.covalent_radius_cordero!=r.covalent_radius_cordero else int(round(r.covalent_radius_cordero))
    e1=ie.get(z);kj=None if e1 is None else int(round(e1*96.48533212))
    out.append([z,r.symbol,r['name'],mass,g,int(r.period),cat[int(r.series_id)],conf(r.electronic_configuration),en,cr,kj,1 if (e1 is not None and z>=104) else 0])
# Lu and Lr sit in the f-block rows of the game's table, so color them with their rows
out[70][6]='Lanthanide';out[102][6]='Actinide'
H='// Element data for the Keeper\'s Toolkit (see README "Where the element numbers come from").\n// [Z, symbol, name, atomic weight, group, period, family, electron configuration, Pauling electronegativity, covalent radius pm (Cordero 2008), first ionization energy kJ/mol (NIST ASD), 1 = calculated value]\n'
rows=',\n'.join(json.dumps(r,ensure_ascii=False,separators=(',',':')) for r in out)
open('ptdata.js','w').write(H+'const PT=['+rows+'];\n')
print(len(out),'elements written to ptdata.js')
