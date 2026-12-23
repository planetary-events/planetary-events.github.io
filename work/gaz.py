import geonamescache as g, json
gc=g.GeonamesCache(min_city_population=500)
c=gc.get_cities()
EU={'AL','AD','AT','BY','BA','BG','HR','CY','CZ','DK','EE','FI','GR','HU','IS','IE','IT','LV','LI','LT','MT','MD','MC','ME','MK','NO','PL','PT','RO','SM','RS','SK','SI','ES','SE','UA','GB','VA','XK'}
def keep(v):
    cc,p=v['countrycode'],v['population']
    if cc in ('BE','LU'): return p>=500
    if cc=='FR': return p>=2000
    if cc in ('NL','CH','DE'): return p>=8000
    if cc in EU or cc=='CA': return p>=15000
    return p>=100000
rows=[]; tzs=[]
for v in sorted(c.values(), key=lambda v:-v['population']):
    if not keep(v): continue
    tz=v['timezone']
    if tz not in tzs: tzs.append(tz)
    rows.append([v['name'],round(v['latitude'],3),round(v['longitude'],3),v['countrycode'],tzs.index(tz)])
EXO={'Bruxelles':('Brussels','BE'),'Anvers':('Antwerp','BE'),'Gand':('Gent','BE'),'Bruges':('Brugge','BE'),'Louvain':('Leuven','BE'),
'Malines':('Mechelen','BE'),'Courtrai':('Kortrijk','BE'),'Ostende':('Ostend','BE'),'Saint-Nicolas':('Sint-Niklaas','BE'),'Alost':('Aalst','BE'),
'Tongres':('Tongeren','BE'),'Ypres':('Ieper','BE'),'Termonde':('Dendermonde','BE'),'Vilvorde':('Vilvoorde','BE'),'Hal':('Halle','BE'),
'Renaix':('Ronse','BE'),'Saint-Trond':('Sint-Truiden','BE'),'Lierre':('Lier','BE'),'Furnes':('Veurne','BE'),'Grammont':('Geraardsbergen','BE'),
'Audenarde':('Oudenaarde','BE'),'Roulers':('Roeselare','BE'),'Menin':('Menen','BE'),'Looz':('Borgloon','BE'),'Léau':('Zoutleeuw','BE'),
'Aix-la-Chapelle':('Aachen','DE'),'Cologne':('Köln','DE'),'Trèves':('Trier','DE'),'Coblence':('Koblenz','DE'),'Mayence':('Mainz','DE'),
'Francfort':('Frankfurt am Main','DE'),'Hambourg':('Hamburg','DE'),'Dresde':('Dresden','DE'),'Nuremberg':('Nürnberg','DE'),'Sarrebruck':('Saarbrücken','DE'),
'Bâle':('Basel','CH'),'Genève':('Geneva','CH'),'Zurich':('Zürich','CH'),'Lucerne':('Luzern','CH'),'Berne':('Bern','CH'),
'La Haye':('The Hague','NL'),'Bois-le-Duc':("'s-Hertogenbosch",'NL'),'Nimègue':('Nijmegen','NL'),'Maëstricht':('Maastricht','NL'),
'Londres':('London','GB'),'Édimbourg':('Edinburgh','GB'),'Douvres':('Dover','GB'),'Cantorbéry':('Canterbury','GB'),
'Venise':('Venice','IT'),'Gênes':('Genoa','IT'),'Turin':('Turin','IT'),'Florence':('Florence','IT'),'Naples':('Naples','IT'),'Milan':('Milan','IT'),'Rome':('Rome','IT'),
'Lisbonne':('Lisbon','PT'),'Barcelone':('Barcelona','ES'),'Séville':('Sevilla','ES'),'Saragosse':('Zaragoza','ES'),
'Varsovie':('Warsaw','PL'),'Cracovie':('Kraków','PL'),'Vienne (Autriche)':('Vienna','AT'),'Prague':('Prague','CZ'),'Moscou':('Moscow','RU'),
'Saint-Pétersbourg':('Saint Petersburg','RU'),'Pékin':('Beijing','CN'),'Le Caire':('Cairo','EG'),'Alger':('Algiers','DZ'),'Copenhague':('Copenhagen','DK'),
'Athènes':('Athens','GR'),'Bucarest':('Bucharest','RO'),'Montréal':('Montréal','CA'),'Québec':('Québec','CA'),'New York':('New York City','US'),
'Mexico':('Mexico City','MX'),'Le Cap':('Cape Town','ZA'),'Varsovie':('Warsaw','PL'),'Belgrade':('Belgrade','RS'),'Budapest':('Budapest','HU'),
'Stockholm':('Stockholm','SE'),'Oslo':('Oslo','NO'),'Helsinki':('Helsinki','FI'),'Dublin':('Dublin','IE'),'Tunis':('Tunis','TN'),'Rabat':('Rabat','MA'),
'Dakar':('Dakar','SN'),'Kinshasa':('Kinshasa','CD'),'Tokyo':('Tokyo','JP'),'Jérusalem':('Jerusalem','IL'),'Istanbul':('Istanbul','TR'),'Sydney':('Sydney','AU')}
# lieux d'observation ajoutés à la main (nom, lat, lon, pays, fuseau)
EXTRA=[['Observatoire de La Fosse (Manhay)',50.276,5.636,'BE','Europe/Brussels']]
for n,la,lo,cc,tz in EXTRA:
    if tz not in tzs: tzs.append(tz)
    rows.append([n,la,lo,cc,tzs.index(tz)])
EXO['La Fosse (observatoire)']=('Observatoire de La Fosse (Manhay)','BE')
idx={}
for i,r in enumerate(rows): idx.setdefault((r[0],r[3]),i)
alias=[]
for a,(n,cc) in EXO.items():
    if (n,cc) in idx: alias.append([a,idx[(n,cc)]])
    else: print('absent',a,n,cc)
json.dump({'tz':tzs,'c':rows,'a':alias},open('gaz.json','w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
import os; print(len(rows), os.path.getsize('gaz.json'))
