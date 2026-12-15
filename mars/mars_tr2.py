# Traductions des textes propres à Mars (partie 2 : blocs HTML du panneau campagne, de « Mars cette nuit », légende et méthodes)
LANGS=['en','nl','de','es','it','pt','ja','zh']
A_B='<a href="https://mars.comea.space/" target="_blank" rel="noopener">'
A_N='<a href="https://ntfy.comea.space/mars-aurora" target="_blank" rel="noopener">'
A_F='<a href="https://marsaurora.aeronomie.be/" target="_blank" rel="noopener">'
A_W='<a href="https://britastro.org/section_information_/mars-section-overview/mars-opposition-2026-27" target="_blank" rel="noopener">'
A_G='<a href="https://gemini.obspm.fr/20241015-aurores-mars/" target="_blank" rel="noopener">'
def links(b,n,f): return f'{A_B}{b} ↗</a> · {A_N}{n} ↗</a> · {A_F}{f} ↗</a>'
H = {
'camp_h': [
 '🛰 Martian aurora and cloud campaign 2027 <span class="small">— COMEA (Grenoble) alert bulletin and BIRA-IASB forum</span>',
 '🛰 Campagne poollicht en wolken op Mars 2027 <span class="small">— waarschuwingsbulletin van COMEA (Grenoble) en forum van het BIRA</span>',
 '🛰 Kampagne Polarlichter und Wolken auf dem Mars 2027 <span class="small">— Warnbulletin des COMEA (Grenoble) und Forum des BIRA-IASB</span>',
 '🛰 Campaña de auroras y nubes marcianas 2027 <span class="small">— boletín de alerta del COMEA (Grenoble) y foro del BIRA-IASB</span>',
 '🛰 Campagna aurore e nubi marziane 2027 <span class="small">— bollettino di allerta del COMEA (Grenoble) e forum del BIRA-IASB</span>',
 '🛰 Campanha de auroras e nuvens marcianas 2027 <span class="small">— boletim de alerta do COMEA (Grenoble) e fórum do BIRA-IASB</span>',
 '🛰 火星のオーロラと雲の観測キャンペーン 2027 <span class="small">— COMEA（グルノーブル）の警報と BIRA-IASB のフォーラム</span>',
 '🛰 2027 火星极光与云观测活动 <span class="small">— COMEA（格勒诺布尔）预警公告与 BIRA-IASB 论坛</span>'],
'camp_load': ['Loading the latest ntfy alerts…','Laatste ntfy-waarschuwingen laden…','Neueste ntfy-Warnungen werden geladen…','Cargando las últimas alertas ntfy…','Caricamento delle ultime allerte ntfy…','Carregando os últimos alertas ntfy…','最新の ntfy 警報を読み込み中…','正在加载最新 ntfy 预警…'],
'camp_links': [
 links('mars.comea.space bulletin','Subscribe to the ntfy alerts “mars-aurora”','Campaign forum (BIRA-IASB)'),
 links('Bulletin mars.comea.space','Abonneren op de ntfy-waarschuwingen „mars-aurora”','Forum van de campagne (BIRA)'),
 links('Bulletin mars.comea.space','ntfy-Warnungen „mars-aurora“ abonnieren','Forum der Kampagne (BIRA-IASB)'),
 links('Boletín mars.comea.space','Suscribirse a las alertas ntfy «mars-aurora»','Foro de la campaña (BIRA-IASB)'),
 links('Bollettino mars.comea.space','Iscriversi alle allerte ntfy «mars-aurora»','Forum della campagna (BIRA-IASB)'),
 links('Boletim mars.comea.space','Assinar os alertas ntfy «mars-aurora»','Fórum da campanha (BIRA-IASB)'),
 links('mars.comea.space の警報','ntfy の警報「mars-aurora」を購読','キャンペーンのフォーラム（BIRA-IASB）'),
 links('mars.comea.space 公告','订阅 ntfy 预警"mars-aurora"','观测活动论坛（BIRA-IASB）')],
'camp_show': ['COMEA aurora alert bulletin: solar wind level at Mars, day by day','Poollicht-waarschuwingsbulletin van COMEA: zonnewindniveau bij Mars, dag per dag','Polarlicht-Warnbulletin des COMEA: Sonnenwindstufe am Mars, Tag für Tag','Boletín de alerta de auroras del COMEA: nivel del viento solar en Marte, día a día','Bollettino di allerta aurore del COMEA: livello del vento solare su Marte, giorno per giorno','Boletim de alerta de auroras do COMEA: nível do vento solar em Marte, dia a dia','COMEA のオーロラ警報：火星での太陽風レベル（日ごと）','COMEA 极光预警公告：火星处太阳风等级（逐日）'],
'camp_lvl': [
 'Levels: quiet &lt; 370 km/s · normal 370–450 · active 450–600 · high ≥ 600 km/s (solar wind); “possible CME arrival (±24 h)”.',
 'Niveaus: rustig &lt; 370 km/s · normaal 370–450 · actief 450–600 · hoog ≥ 600 km/s (zonnewind); „possible CME arrival (±24 h)”.',
 'Stufen: ruhig &lt; 370 km/s · normal 370–450 · aktiv 450–600 · hoch ≥ 600 km/s (Sonnenwind); „possible CME arrival (±24 h)“.',
 'Niveles: calma &lt; 370 km/s · normal 370–450 · activo 450–600 · alto ≥ 600 km/s (viento solar); «possible CME arrival (±24 h)».',
 'Livelli: calmo &lt; 370 km/s · normale 370–450 · attivo 450–600 · elevato ≥ 600 km/s (vento solare); «possible CME arrival (±24 h)».',
 'Níveis: calmo &lt; 370 km/s · normal 370–450 · ativo 450–600 · elevado ≥ 600 km/s (vento solar); «possible CME arrival (±24 h)».',
 'レベル：静穏 &lt; 370 km/s · 通常 370–450 · 活発 450–600 · 高 ≥ 600 km/s（太陽風）、「possible CME arrival (±24 h)」（CME 到達の可能性 ±24 時間）。',
 '等级：平静 &lt; 370 km/s · 正常 370–450 · 活跃 450–600 · 高 ≥ 600 km/s（太阳风）；"possible CME arrival (±24 h)"（CME 可能到达，±24 小时）。'],
'camp_gem': [
 f'📖 {A_G}Observing advice from the previous campaign ↗</a> <span>(API ProAm Gemini, Paris Observatory, October 2024): broad and narrow blue filters around 425 nm, telescope of at least 200 to 250 mm, monochrome camera, area to watch near the limb and the central meridian.</span>',
 f'📖 {A_G}Waarnemingstips van de vorige campagne ↗</a> <span>(API ProAm Gemini, Observatoire de Paris, oktober 2024): brede en smalle blauwe filters rond 425 nm, telescoop van minstens 200 tot 250 mm, monochrome camera, zone te volgen nabij de rand en de centrale meridiaan.</span>',
 f'📖 {A_G}Beobachtungstipps der vorigen Kampagne ↗</a> <span>(API ProAm Gemini, Observatoire de Paris, Oktober 2024): breite und schmale Blaufilter um 425 nm, Teleskop ab 200 bis 250 mm, Monochromkamera, zu beobachtender Bereich nahe dem Rand und dem Zentralmeridian.</span>',
 f'📖 {A_G}Consejos de observación de la campaña anterior ↗</a> <span>(API ProAm Gemini, Observatorio de París, octubre de 2024): filtros azules ancho y estrecho hacia 425 nm, telescopio de al menos 200 a 250 mm, cámara monocroma, zona a vigilar cerca del limbo y del meridiano central.</span>',
 f'📖 {A_G}Consigli di osservazione della campagna precedente ↗</a> <span>(API ProAm Gemini, Osservatorio di Parigi, ottobre 2024): filtri blu largo e stretto verso 425 nm, telescopio di almeno 200–250 mm, camera monocromatica, zona da sorvegliare vicino al lembo e al meridiano centrale.</span>',
 f'📖 {A_G}Dicas de observação da campanha anterior ↗</a> <span>(API ProAm Gemini, Observatório de Paris, outubro de 2024): filtros azuis largo e estreito em torno de 425 nm, telescópio de pelo menos 200 a 250 mm, câmera monocromática, zona a vigiar perto do limbo e do meridiano central.</span>',
 f'📖 {A_G}前回のキャンペーンの観測アドバイス ↗</a> <span>（API ProAm Gemini、パリ天文台、2024年10月、フランス語）：425 nm 付近の広帯域と狭帯域の青フィルター、口径 200〜250 mm 以上の望遠鏡、モノクロカメラ、縁と中央子午線の近くを監視。</span>',
 f'📖 {A_G}上一次观测活动的观测建议 ↗</a> <span>（API ProAm Gemini，巴黎天文台，2024 年 10 月，法语）：425 nm 附近的宽带和窄带蓝色滤镜，口径至少 200–250 mm 的望远镜，黑白相机，重点关注边缘和中央经线附近。</span>'],
'camp_tbd': [
 'To be defined with the campaign team: information to display, cross-check with each observer’s night, data to record and how to submit it.',
 'Nog te bepalen met het campagneteam: welke informatie getoond wordt, afstemming op de nacht van elke waarnemer, te noteren gegevens en manier van insturen.',
 'Mit dem Kampagnenteam noch festzulegen: anzuzeigende Informationen, Abgleich mit der Nacht jedes Beobachters, zu notierende Daten und Einsendeformat.',
 'Por definir con el equipo de la campaña: información a mostrar, cruce con la noche de cada observador, datos a anotar y formato de envío.',
 'Da definire con il gruppo della campagna: informazioni da mostrare, incrocio con la notte di ciascun osservatore, dati da annotare e formato di invio.',
 'A definir com a equipe da campanha: informações a exibir, cruzamento com a noite de cada observador, dados a anotar e formato de envio.',
 'キャンペーンチームと調整中：表示する情報、各観測者の夜との照合、記録するデータと送付方法。',
 '待与观测活动团队确定：显示哪些信息、与各观测者夜晚的匹配、需记录的数据及提交方式。'],
'mn_wx': [f'📰 {A_W}Recent Mars observations: BAA Mars Section 2026-27 opposition blog ↗</a>',f'📰 {A_W}Recente waarnemingen van Mars: blog van de oppositie 2026-27 van de Mars-sectie van de BAA ↗</a>',f'📰 {A_W}Aktuelle Marsbeobachtungen: Blog zur Opposition 2026-27 der Mars-Sektion der BAA ↗</a>',f'📰 {A_W}Observaciones recientes de Marte: blog de la oposición 2026-27 de la sección Marte de la BAA ↗</a>',f'📰 {A_W}Osservazioni recenti di Marte: blog dell’opposizione 2026-27 della sezione Marte della BAA ↗</a>',f'📰 {A_W}Observações recentes de Marte: blog da oposição 2026-27 da seção Marte da BAA ↗</a>',f'📰 {A_W}最近の火星の観測：BAA 火星部会の 2026-27 年の衝のブログ ↗</a>',f'📰 {A_W}火星近期观测：BAA 火星组 2026-27 冲日博客 ↗</a>'],
'mn_h': ['Mars tonight','Mars vannacht','Mars heute Nacht','Marte esta noche','Marte stanotte','Marte esta noite','今夜の火星','今夜火星'],
'mn_t1': ['Central meridian of features and night-side aurora zone','Centrale meridiaan van de formaties en poollichtzone aan de nachtzijde','Zentralmeridian der Formationen und Polarlichtzone auf der Nachtseite','Meridiano central de las formaciones y zona de auroras en el lado nocturno','Meridiano centrale delle formazioni e zona delle aurore sul lato notturno','Meridiano central das formações e zona de auroras no lado noturno','地形の中央子午線通過と夜側のオーロラ帯','地貌过中央经线与夜侧极光区'],
'mn_t2': ['Phase and night side','Fase en nachtzijde','Phase und Nachtseite','Fase y cara nocturna','Fase e lato notturno','Fase e face noturna','位相と夜側','相位与夜侧'],
'mn_t3': ['Altitude of Mars above the horizon, clouds and jet stream','Hoogte van Mars boven de horizon, wolken en straalstroom','Höhe des Mars über dem Horizont, Wolken und Jetstream','Altura de Marte sobre el horizonte, nubes y corriente en chorro','Altezza di Marte sull’orizzonte, nubi e corrente a getto','Altura de Marte acima do horizonte, nuvens e corrente de jato','地平線上の火星の高度、雲とジェット気流','火星地平高度、云量与高空急流'],
}

def legend(night,twi,day,alt,cm,cru,crn,key,now):
    return ('      <span><i style="background:#060a18"></i>'+night+'</span><span><i style="background:#22305a"></i>'+twi+'</span><span><i style="background:#4a5a86"></i>'+day+'</span>\n'
     '      <span><i style="background:#c99a2e;opacity:.75"></i>'+alt+'</span>\n'
     '      <span><i style="background:#62c48e;width:3px;height:12px"></i> '+cm+'</span>\n'
     '      <span><i style="background:#ff7ad9;width:4px;height:12px"></i> '+cru+'</span><span><i style="background:#9b6dff;width:4px;height:12px"></i> '+crn+'</span>\n'
     '      <span><i style="background:#ffd27a;width:10px;height:3px"></i> '+key+'</span>\n'
     '      <span>'+now+'</span>')
J='<span class="jminTxt">10</span>'
LEG=[
 legend('Night (Sun &lt; −12°)','Twilight','Day',f'Mars more than {J}° high','feature visible on the lit disc, line = central-meridian transit','aurora zone facing Earth','aurora zone visible on the night side (magnetic crust of Terra Cimmeria and Sirenum)','key date (opposition, retrograde motion, Ls…)','green line = now · click a night to animate it'),
 legend('Nacht (Zon &lt; −12°)','Schemering','Dag',f'Mars hoger dan {J}°','formatie zichtbaar op de verlichte schijf, streep = doorgang door de centrale meridiaan','poollichtzone naar de aarde gericht','poollichtzone zichtbaar aan de nachtzijde (gemagnetiseerde bodem van Terra Cimmeria en Sirenum)','belangrijke datum (oppositie, retrograde beweging, Ls…)','groene lijn = nu · klik op een nacht om ze te animeren'),
 legend('Nacht (Sonne &lt; −12°)','Dämmerung','Tag',f'Mars höher als {J}°','Formation auf der beleuchteten Scheibe sichtbar, Strich = Zentralmeridiandurchgang','Polarlichtzone der Erde zugewandt','Polarlichtzone auf der Nachtseite sichtbar (magnetisierte Kruste von Terra Cimmeria und Sirenum)','wichtiges Datum (Opposition, Rückläufigkeit, Ls…)','grüne Linie = jetzt · eine Nacht anklicken, um sie zu animieren'),
 legend('Noche (Sol &lt; −12°)','Crepúsculo','Día',f'Marte a más de {J}° de altura','formación visible en el disco iluminado, trazo = paso por el meridiano central','zona de auroras frente a la Tierra','zona de auroras visible en el lado nocturno (suelo magnetizado de Terra Cimmeria y Sirenum)','fecha clave (oposición, retrogradación, Ls…)','línea verde = ahora · haga clic en una noche para animarla'),
 legend('Notte (Sole &lt; −12°)','Crepuscolo','Giorno',f'Marte a più di {J}° di altezza','formazione visibile sul disco illuminato, tratto = passaggio al meridiano centrale','zona delle aurore rivolta verso la Terra','zona delle aurore visibile sul lato notturno (suolo magnetizzato di Terra Cimmeria e Sirenum)','data chiave (opposizione, moto retrogrado, Ls…)','linea verde = adesso · cliccate una notte per animarla'),
 legend('Noite (Sol &lt; −12°)','Crepúsculo','Dia',f'Marte a mais de {J}° de altura','formação visível no disco iluminado, traço = passagem pelo meridiano central','zona de auroras voltada para a Terra','zona de auroras visível no lado noturno (solo magnetizado de Terra Cimmeria e Sirenum)','data importante (oposição, retrogradação, Ls…)','linha verde = agora · clique em uma noite para animá-la'),
 legend('夜（太陽 &lt; −12°）','薄明','昼',f'火星の高度 {J}° 以上','照らされた円面上で見える地形、線 = 中央子午線通過','オーロラ帯が地球側','オーロラ帯が夜側で見える（テラ・キンメリアとシレヌムの磁化した地殻）','主な日付（衝、逆行、Ls…）','緑の線 = 現在 · 夜をクリックするとアニメーション'),
 legend('夜间（太阳 &lt; −12°）','晨昏','白天',f'火星高度超过 {J}°','地貌在受照圆面上可见，竖线 = 过中央经线','极光区朝向地球','极光区在夜侧可见（辛梅利亚与塞壬台地的磁化地壳）','关键日期（冲日、逆行、Ls…）','绿线 = 现在 · 点击某一夜可播放动画'),
]

# pied de page de la partie Mars (sources), 9 langues
def _foot(made,ver,data,items):
    return f'{made}<b>Xavier Meex</b>, {ver}<br>\n  {data}'+' · '.join(items)
FOOT={
'fr':_foot('Réalisation : ','avec l’aide de Claude (Anthropic) · version du 15 décembre 2026','Données : ',['JPL DE421 et JPL Horizons (éphémérides de Mars)','UAI 2015 (orientation de Mars)','NASA / Mars Global Surveyor MAG/ER (champ magnétique crustal, Connerney et al., 2005)','COMEA (bulletin d’alerte, canal ntfy)','IASB (forum de la campagne)','API ProAm Gemini / Observatoire de Paris (conseils d’observation)','BAA, section Mars (météo martienne)','Open-Meteo (météo)','GeoNames · OpenStreetMap (Nominatim)','méthodes de J. Meeus','carte de surface de Mars : Stellarium']),
'en':_foot('Made by ','with help from Claude (Anthropic) · version of 15 December 2026','Data: ',['JPL DE421 and JPL Horizons (Mars ephemerides)','IAU 2015 (orientation of Mars)','NASA / Mars Global Surveyor MAG/ER (crustal magnetic field, Connerney et al., 2005)','COMEA (alert bulletin, ntfy channel)','BIRA-IASB (campaign forum)','API ProAm Gemini / Paris Observatory (observing advice)','BAA Mars Section (Martian weather)','Open-Meteo (weather)','GeoNames · OpenStreetMap (Nominatim)','methods of J. Meeus','Mars surface map: Stellarium']),
'nl':_foot('Gemaakt door ','met hulp van Claude (Anthropic) · versie van 15 december 2026','Gegevens: ',['JPL DE421 en JPL Horizons (efemeriden van Mars)','IAU 2015 (oriëntatie van Mars)','NASA / Mars Global Surveyor MAG/ER (magnetisch veld van de korst, Connerney e.a., 2005)','COMEA (waarschuwingsbulletin, ntfy-kanaal)','BIRA (forum van de campagne)','API ProAm Gemini / Observatoire de Paris (waarnemingstips)','BAA, Mars-sectie (Marsweer)','Open-Meteo (weer)','GeoNames · OpenStreetMap (Nominatim)','methoden van J. Meeus','oppervlaktekaart van Mars: Stellarium']),
'de':_foot('Erstellt von ','mit Hilfe von Claude (Anthropic) · Version vom 15. Dezember 2026','Daten: ',['JPL DE421 und JPL Horizons (Marsephemeriden)','IAU 2015 (Orientierung des Mars)','NASA / Mars Global Surveyor MAG/ER (Krustenmagnetfeld, Connerney et al., 2005)','COMEA (Warnbulletin, ntfy-Kanal)','BIRA-IASB (Forum der Kampagne)','API ProAm Gemini / Observatoire de Paris (Beobachtungstipps)','BAA, Mars-Sektion (Marswetter)','Open-Meteo (Wetter)','GeoNames · OpenStreetMap (Nominatim)','Methoden von J. Meeus','Oberflächenkarte des Mars: Stellarium']),
'es':_foot('Realización: ','con la ayuda de Claude (Anthropic) · versión del 15 de diciembre de 2026','Datos: ',['JPL DE421 y JPL Horizons (efemérides de Marte)','UAI 2015 (orientación de Marte)','NASA / Mars Global Surveyor MAG/ER (campo magnético de la corteza, Connerney et al., 2005)','COMEA (boletín de alerta, canal ntfy)','BIRA-IASB (foro de la campaña)','API ProAm Gemini / Observatorio de París (consejos de observación)','BAA, sección Marte (meteorología marciana)','Open-Meteo (meteorología)','GeoNames · OpenStreetMap (Nominatim)','métodos de J. Meeus','mapa de superficie de Marte: Stellarium']),
'it':_foot('Realizzazione: ','con l’aiuto di Claude (Anthropic) · versione del 15 dicembre 2026','Dati: ',['JPL DE421 e JPL Horizons (effemeridi di Marte)','IAU 2015 (orientamento di Marte)','NASA / Mars Global Surveyor MAG/ER (campo magnetico crostale, Connerney et al., 2005)','COMEA (bollettino di allerta, canale ntfy)','BIRA-IASB (forum della campagna)','API ProAm Gemini / Osservatorio di Parigi (consigli di osservazione)','BAA, sezione Marte (meteo marziano)','Open-Meteo (meteo)','GeoNames · OpenStreetMap (Nominatim)','metodi di J. Meeus','mappa di superficie di Marte: Stellarium']),
'pt':_foot('Realização: ','com a ajuda de Claude (Anthropic) · versão de 15 de dezembro de 2026','Dados: ',['JPL DE421 e JPL Horizons (efemérides de Marte)','UAI 2015 (orientação de Marte)','NASA / Mars Global Surveyor MAG/ER (campo magnético crustal, Connerney et al., 2005)','COMEA (boletim de alerta, canal ntfy)','BIRA-IASB (fórum da campanha)','API ProAm Gemini / Observatório de Paris (dicas de observação)','BAA, seção Marte (meteorologia marciana)','Open-Meteo (meteorologia)','GeoNames · OpenStreetMap (Nominatim)','métodos de J. Meeus','mapa de superfície de Marte: Stellarium']),
'ja':_foot('制作：','Claude（Anthropic）の協力 · 2026年12月15日版','データ：',['JPL DE421 と JPL Horizons（火星の暦）','IAU 2015（火星の自転軸の向き）','NASA / マーズ・グローバル・サーベイヤー MAG/ER（地殻磁場、Connerney ほか 2005）','COMEA（警報、ntfy チャンネル）','BIRA-IASB（キャンペーンのフォーラム）','API ProAm Gemini / パリ天文台（観測アドバイス）','BAA 火星部会（火星の天気）','Open-Meteo（天気）','GeoNames · OpenStreetMap（Nominatim）','J. Meeus の計算法','火星の表面地図：Stellarium']),
'zh':_foot('制作：','在 Claude（Anthropic）协助下完成 · 2026年12月15日版','数据：',['JPL DE421 与 JPL Horizons（火星历表）','IAU 2015（火星自转轴取向）','NASA / 火星全球勘测者号 MAG/ER（地壳磁场，Connerney 等，2005）','COMEA（预警公告，ntfy 频道）','BIRA-IASB（观测活动论坛）','API ProAm Gemini / 巴黎天文台（观测建议）','BAA 火星组（火星天气）','Open-Meteo（天气）','GeoNames · OpenStreetMap（Nominatim）','J. Meeus 的方法','火星表面地图：Stellarium']),
}
