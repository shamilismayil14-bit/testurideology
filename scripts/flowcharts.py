# Flowchart source (family test, family trees, modifiers). convert.py reads TREES and MOD from here;
# the rest of this file draws the Whiteboard version.
import json
def Q(label,*ans): return (label,list(ans))
R=lambda s:s  # result is a str
REL_ECON=lambda soc,cath=False: Q("**R2** What economy does your faith call for?",
    ("Socialism",soc),("Widespread small property", "Distributism" if cath is not None else None),("No particular economy","__R3__"))
def relig(soc,vals,off,full):
    a=[("Socialism",soc)]
    if vals[0]=="CHR": a.append(("Widespread small property","Distributism")); vals=vals[1]
    a.append(("No particular economy",Q("**R3** How far should religious law bind the state?",("Values only, in a democracy",vals),("An official religion and moral laws",off),("Full religious law",full))))
    return Q("**R2** What economy does your faith call for?",*a)
ISL_FULL=Q("**R4** Who should rule, and how?",("An elected Islamic government","Islamism (Brotherhood)"),("A supreme cleric, after revolution","Velayat-e faqih"),("A caliph, won without violence","Hizb ut-Tahrir"),("A caliphate by armed struggle","Salafi-jihadism"),("No party politics: the first generations","Salafism"))
TREES=[
("1. Family test",Q("**Q1** What is the mode of production in this society?",
  ("Capitalism",Q("**Q3** Does the state exist in this society?",("No","Liberalism (L1a)"),("Yes",Q("**Q4** Tradition and order above liberty and rights?",("No","Liberalism"),("Yes",Q("**Q5** Is religion or your nation the justification for your politics?",("No","Conservatism"),("Yes",Q("**Q6** If nation and religion clashed, which side?",("Religion","Religious politics"),("Nation",Q("**Q2** Were the Enlightenment and the revolutions good?",("No","Fascism"),("Yes or mixed","Conservatism + nationalist"))))))))))),
  ("Socialism",Q("**Q3** Does the state exist in this society?",("No","Anarchism"),("Yes",Q("**Q5** Is religion or your nation the justification for your politics?",("No","Socialism"),("Yes",Q("**Q6** If nation and religion clashed, which side?",("Religion","Religious politics"),("Nation",Q("**Q2** Were the Enlightenment and the revolutions good?",("No","Fascism"),("Yes or mixed","Socialism + national liberation"))))))))),
  ("Something else (feudal, small property, religious)",Q("**Q3** Does the state exist in this society?",("No","Anarchism"),("Yes",Q("**Q5** Is religion or your nation the justification for your politics?",("No","Conservatism"),("Yes",Q("**Q6** If nation and religion clashed, which side?",("Religion","Religious politics"),("Nation",Q("**Q2** Were the Enlightenment and the revolutions good?",("No","Fascism"),("Yes or mixed","Conservatism + nationalist"))))))))),
  ("Corporatism",Q("**Q5** Is religion or your nation the justification for your politics?",("No",Q("**Q2** Were the Enlightenment and the revolutions good?",("Yes","Liberalism"),("Mixed or no","Conservatism"))),("Yes",Q("**Q6** If nation and religion clashed, which side?",("Religion","Religious politics"),("Nation",Q("**Q2** Were the Enlightenment and the revolutions good?",("No","Fascism"),("Yes or mixed","Conservatism + nationalist"))))))))),
("2a. Liberalism",Q("**Start** Did you answer Q3 = no state?",
  ("Yes",Q("**L1a** Is a private-law monarchy better than democracy?",("Yes","Paleolibertarianism"),("No","Anarcho-capitalism"))),
  ("No",Q("**L2** What should the state mainly do?",
    ("Only police, courts, defence",Q("**L3** Should land and natural resources belong to everyone?",("Yes, one tax on land value","Georgism"),("Yes, an equal share for everyone","Left-libertarianism"),("No",Q("**L4** Main reason for a small state?",("Rational self-interest","Objectivism"),("Technology frees us from the state","Technolibertarianism"),("Free markets help the poor most","Neoclassical liberalism"),("Individual rights","Libertarianism"))))),
    ("Limited government, free trade",Q("**L5** Should tradition and religion guide society?",("Yes","Conservative liberalism"),("No","Classical liberalism"))),
    ("Guarantee markets, privatise",Q("**L5** Should tradition and religion guide society?",("Yes","Conservative liberalism"),("No","Neoliberalism"))),
    ("Strict rules for competition","Ordoliberalism"),
    ("Regulate, provide welfare",Q("**L6** Is freedom mainly not being under arbitrary power, kept by active citizens?",("Yes","Civic republicanism"),("No","Social liberalism"))),
    ("Full welfare state, strong unions",Q("**L7** Accept markets and globalisation, invest in skills?",("Yes","Third Way"),("No","Social democracy"))))))),
("2b. Conservatism",Q("**C1** What should be conserved?",
  ("A pre-modern order, to be restored",Q("**C2** What is at the centre of that order?",
    ("A monarchy",Q("**C2a** What kind of monarchy?",("Lords hold land under the king","Feudal monarchy"),("Estates share power","Estates monarchy"),("King chosen by the nobles","Elective monarchy"),("One ruler, full power","Absolute monarchy"),("A reforming ruler guided by reason","Enlightened absolutism"),("Only the rightful dynasty","Legitimism"),("Any monarchy","Monarchism"))),
    ("A sacred, esoteric tradition","Traditionalist School"),("A sovereign run like a company","Neoreaction"),("The old ways in general","Reactionary"))),
  ("The existing order, changed slowly",Q("**C3** Should conservatives rule democratically?",("No","Authoritarian conservatism"),("Yes",Q("**C4** What kind of conservative state?",
    ("A crown at the centre",Q("**C4a** Should the monarch keep real powers?",("Yes","Limited constitutional monarchy"),("No, ceremonial","Parliamentary monarchy"))),
    ("Paternalist welfare","One-nation conservatism"),("Markets plus morality","Fusionism"),("Closed borders, protection","Paleoconservatism"),("Strong president, independence","Gaullism"),("Nation and faith over liberalism","National conservatism"),("State pursues the common good","Postliberalism"),("Spread democracy abroad","Neoconservatism"),("Gradual, prudent change","Burkean conservatism"),("Nation first, against immigration and elites","Radical right populism"))))))),
("2c. Socialism",Q("**S1** How is socialism reached?",
  ("Moral persuasion, ethics or example",Q("**N1** Why socialism?",("Ethics comes first","Ethical socialism"),("Our traditional communal life","African socialism"),("It works better for working people",Q("**N2** What builds it?",("Model communities","Utopian socialism"),("Co-ops built now","Cooperativism"),("Self-governing guilds","Guild socialism"),("Councils negotiating plans","Participatory economics"),("Social firms in markets","Market socialism"),("The state, through reforms",Q("**N2a** How?",("Elections, mass movement","Democratic socialism"),("Gradual, expert-led","Fabianism"),("State-funded co-ops","Lassalleanism"))))))),
  ("Laws of history, class struggle",Q("**S2** Is your Marxism mainly a method or a programme?",
    ("A method of analysis",Q("**S2a** Which method?",("Class consciousness, Hegel","Lukács, Korsch"),("Hegemony, war of position","Gramscianism"),("Critical theory of culture","Frankfurt School"),("Structures without a subject","Structural Marxism"),("Alienation, young Marx","Marxist humanism"),("Analytic philosophy","Analytical Marxism"))),
    ("A programme for action",Q("**S3** Is a vanguard party needed?",
      ("No",Q("**S3a** Who or what leads?",("Workers' councils","Council communism"),("Mass spontaneous action","Luxemburgism"),("A party guarding a pure programme","Bordigism"),("No transition: communism at once","Communization"),("Workers' autonomy, refusal of work","Autonomism"),("A mass party winning a majority","Orthodox Marxism"),("A middle road, national autonomy","Austro-Marxism"),("Marx and Engels only","Classical Marxism"))),
      ("Yes",Q("**S4** Can socialism be built in one country?",
        ("No",Q("**S5** What was the USSR?",("Degenerated workers' state",Q("**S5a** How should the party be built?",("Independent Trotskyist parties","Orthodox Trotskyism"),("Inside mass reformist parties","Grantism"),("Reunified Fourth International","Pabloism, USFI"),("Democratic revolutions as steps","Morenoism"),("Nuclear war or aliens","Posadism"),("No firm view","Trotskyism"))),("State capitalist","Cliffism"),("A new exploiting class","Third Camp"))),
        ("Yes",Q("**S6** Which model guides you?",("USSR before and after 1956, Cuba, China, Vietnam, Laos","Marxism-Leninism"),("Stalin's USSR, not after 1956","Anti-revisionism"),("Albania under Hoxha","Hoxhaism"),("Mao's China",Q("**S6a** What does Maoism mean to you?",("People's war is universal","Marxism-Leninism-Maoism"),("The leader's Thought is a new stage","Gonzaloism"),("Revolution only from the Global South","Maoist Third-Worldism"),("Mao's line for China and similar countries","Maoism"))),("Self-management outside both blocs","Titoism"),("A guerrilla band","Guevarism"),("Self-reliance under the leader","Juche"),("Parliamentary road, independent of Moscow","Eurocommunism"))))))))))),
("2d. Anarchism",Q("**A1** What is at the centre of your anarchism?",
  ("The economy and class",Q("**A2** How is the economy organised?",("Markets between worker-owners","Mutualism"),("Left open","Anarchism without adjectives"),("Collective ownership, by work or by need",Q("**A3** How should anarchists organise?",("Revolutionary unions","Anarcho-syndicalism"),("One unified organisation","Platformism, especifismo"),("One umbrella for all","Synthesis anarchism"),("Affinity groups, attack","Insurrectionary anarchism"),("No fixed form",Q("**A3a** Pay by work or by need?",("By work","Collectivist anarchism"),("By need","Anarcho-communism"))))))),
  ("The free individual",Q("**A4** Do individuals have natural rights?",("Yes","Individualist anarchism"),("No, rights are \"spooks\"","Egoism (Stirner)"))),
  ("Patriarchy","Anarcha-feminism"),
  ("Nature and civilisation",Q("**A5** What is the problem?",("Industry and ecological damage","Green anarchism"),("Civilisation itself","Anarcho-primitivism"),("Hierarchy over nature: municipal assemblies","Communalism (Bookchin)"))),
  ("Coercion as un-Christian","Christian anarchism"),("The left itself","Post-left anarchy"))),
("2e. Fascism",Q("**F1** How should power be won today?",
  ("Elections",Q("**F1a** After winning, replace the system with a new order?",("Yes","Neo-fascism"),("No, govern within it","Radical right populism (conservatism, border case)"))),
  ("Culture and online metapolitics",Q("**F1b** Should each people keep to its own land and culture?",("Yes","Identitarianism"),("No, fight the culture war","Alt-right"))),
  ("A national revolution",Q("**F2** Who belongs to the nation?",
    ("A race",Q("**F2a** What is the core?",("An occult, spiritual worldview","Esoteric fascism"),("Hitler's programme as it was","Nazism"),("That programme adapted for today","Neo-Nazism"))),
    ("The citizens of the national state",Q("**F3** How should the economy work?",
      ("Corporations under the state",Q("**F4** What crowns the state?",("A secular state","Italian fascism"),("An emperor","Japanese statism"),("Catholic faith",Q("**F4a** Which model?",("Spain","Falangism"),("Austria","Austrofascism"),("Brazil","Brazilian Integralism"),("Church and nation fused","Clerical fascism"))))),
      ("Nationalised against big capital",Q("**F3a** Which line?",("Against capitalism and communism, worldwide","Third Position"),("Bolshevik economics with nationalism","National Bolshevism"),("Anti-capitalist national socialism","Strasserism"))))))))),
("2f. Religious politics",Q("**R1** Which religion?",
  ("Christian",Q("**R1a** Which church?",
    ("Catholic",relig("Liberation theology",("CHR","Christian democracy"),"Christian nationalism","Catholic integralism")),
    ("Protestant",relig("Social Gospel",("CHR","Christian democracy"),"Christian nationalism","Theonomy")),
    ("Orthodox",relig("Christian socialism",("CHR","Christian democracy"),"Orthodox symphonia","Orthodox symphonia")))),
  ("Islamic",relig("Islamic socialism",Q("**R3a** Reinterpret Islam for modern times?",("Yes","Islamic modernism"),("No","Muslim democracy")),"Islamism (Brotherhood)",ISL_FULL)),
  ("Jewish",relig("Religious socialist Zionism","Haredi politics","Religious Zionism","Kahanism")),
  ("Hindu",relig("Gandhian sarvodaya","Gandhian politics","Hindutva","Hindutva")),
  ("Buddhist",relig("Buddhist socialism","Engaged Buddhism","Buddhist nationalism","Buddhist nationalism"))))
]
QW,AW,QH,AH,IND,GAP=440,400,56,52,48,22
els=[]; arrows=[]
def emit(node,x,y):
    label,ans=node
    qid=len(els); els.append(dict(type="shape",kind="rounded",color="yellow",w=QW,h=QH,x=x,y=y,text=label)); y+=QH+GAP
    for opt,tg in ans:
        aid=len(els)
        if isinstance(tg,str):
            els.append(dict(type="shape",kind="rounded",color="blue",w=AW,h=AH,x=x+IND,y=y,text="%s\n→ **%s**"%(opt,tg))); y+=AH+GAP
        else:
            els.append(dict(type="shape",kind="rounded",color="white",w=AW,h=AH,x=x+IND,y=y,text="%s\n→ %s"%(opt,tg[0].split("**")[1]))); y+=AH+GAP
            cid=len(els); y=emit(tg,x+IND,y)
            arrows.append((aid,cid))
    return y+GAP
COLW=1050; bottoms=[]
cont=[]
for i,(title,tree) in enumerate(TREES):
    x=i*COLW; y0=0
    ci=len(els); els.append(None)
    yb=emit(tree,x+24,y0+56)
    if title.startswith("1."):
        els.append(dict(type="text",size="small",wrap=900,x=x+24,y=yb,text="Q2 has one job: among people who put the nation first, rejecting the Enlightenment marks fascism. \"This society\" = the lower phase.")); yb+=70
    if "Socialism" in title:
        els.append(dict(type="text",size="small",wrap=900,x=x+24,y=yb,text="Ho Chi Minh Thought counts as Marxism-Leninism. Then only leftover axes: planning, unemployment, state authority, progressivism.")); yb+=70
    if "Liberalism" in title:
        els.append(dict(type="text",size="small",wrap=900,x=x+24,y=yb,text="Liberal internationalism is the modifier \"internationalist\" (section 3).")); yb+=60
    els[ci]=dict(type="container",text=title,x=x,y=y0,w=COLW-60,h=yb-y0+10)
    bottoms.append(yb)
MOD={"Liberalism":[("Shared national identity protected by the state?","liberal nationalist"),("Women's equality a central aim?","liberal feminist"),("Technology and markets solve the ecological crisis?","ecomodernist"),("Recognition for cultural groups?","multiculturalist"),("First loyalty to humanity, through global institutions?","cosmopolitan"),("Spread democracy and rights through international institutions?","internationalist"),("People against a corrupt elite?","populist")],
"Conservatism":[("Conserve nature and landscape as inheritance?","green conservative"),("Small farmers and rural life as the basis?","agrarian"),("Grounded in religion, without religious law?","religious conservative"),("People against a corrupt elite?","populist")],
"Socialism":[("Ecological crisis central?","eco-socialist"),("Women's liberation tied to the end of capitalism?","socialist feminist"),("Liberation from imperialism central?","national liberation"),("Broad people's movement against the elite?","left populist"),("Planning with computers and cybernetics?","cybernetic"),("State actively promotes atheism?","state atheist"),("LGBT liberation central?","queer")],
"Anarchism":[("Reject all violence, even in revolution?","anarcho-pacifist"),("Queer liberation central?","queer anarchist"),("Indigenous sovereignty central?","indigenous anarchist")],
"Fascism":[("Homeland's nature and soil sacred?","eco-fascist"),("Unite with related peoples into one bloc?","pan-nationalist")],
"Religious politics":[("Women's rights argued from within your faith?","religious feminist"),("Care for creation a religious duty?","eco-theological"),("Your faith rejects all war?","religious pacifist")]}
ytop=max(bottoms)+80; ci=len(els); els.append(None); ym=ytop
for i,(f,qs) in enumerate(MOD.items()):
    x=i*COLW+24; yy=ytop+56
    els.append(dict(type="text",x=x,y=yy,text="**%s**"%f)); yy+=40
    for q,m in qs:
        els.append(dict(type="shape",kind="rounded",color="yellow",w=QW,h=QH,x=x,y=yy,text=q))
        els.append(dict(type="shape",kind="rounded",color="white",w=AW-160,h=QH,x=x+QW+16,y=yy,text="Yes → adds **%s**"%m)); yy+=QH+GAP
    ym=max(ym,yy)
els[ci]=dict(type="container",text="3. Modifier questions (after the family tree; each yes adds a word to the result)",x=0,y=ytop,w=6*COLW-60,h=ym-ytop+20)
# containers first
order=[i for i,e in enumerate(els) if e["type"]=="container"]+[i for i,e in enumerate(els) if e["type"]!="container"]
ids={}
nid=4
for i in order: ids[i]="e%d"%nid; nid+=1
out=[(ids[i],els[i]) for i in order]
for a,c in arrows: out.append(("e%d"%nid,dict(type="arrow",**{"from":ids[a],"to":ids[c],"fromSide":"bottom","toSide":"top"}))); nid+=1
json.dump(out,open("whiteboard_out.json","w"))
print(len(out),nid, max(bottoms), ym)
