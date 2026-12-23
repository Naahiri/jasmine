#!/usr/bin/env python3
"""Veille Jasmine : lit les API officielles (France Travail, Adzuna, si leurs clés sont fournies) et les flux d'offres publics des sites carrières et écrit donnees.js. Python standard, aucune dépendance."""
import json,re,html,os,sys,time,urllib.parse,urllib.request,concurrent.futures as cf
from datetime import datetime,timezone,timedelta
from email.utils import parsedate_to_datetime
from pathlib import Path
from entreprises import E
OUI=re.compile(r"\bcrm\b|fid[ée]lis|r[ée]tention|e-?\s?commerce|e-?shop|marketplace|marketing|digital|e-?mailing|newsletter|lifecycle|exp[ée]rience client|relation.? clients?|service.? clients?|customer (care|service|experience|success|support|relation)|communicat|assistant.{0,14}(export|adv)\b|administration des ventes|social media|community|r[ée]seaux sociaux|contenu|content|trafic|traffic|acquisition|influence|brand|chef.{0,8} de produit|chef.{0,8} de projet (web|digital|crm|market)|e-?merchandis",re.I)
NON=re.compile(r"\bstage\b|stagiaire|\bintern(ship)?\b|altern(ance|ant)|apprenti|pr[áa]cticas|\bvie\b|\bhead\b|directeur|directrice|director|\bvp\b|vice.president|principal|\bstaff\b|engineer|ing[ée]nieur|d[ée]velopp(eur|euse)|developer|data (scien|engin|analy)|comptable|account executive|sales|commercial|juri|legal|vend(eur|euse)|conseiller|magasin|boutique|freelance|\bdesigner\b|paie|recrut|talent|finance|controller|contr[ôo]leur|entrep[ôo]t|warehouse|caviste|rider|beauty host|candidature spontan",re.I)
SENIOR=re.compile(r"senior|\blead\b|responsable|\bmanager\b|expert",re.I)
FR=re.compile(r"france|paris|île|ile-de|levallois|neuilly|boulogne|clichy|issy|puteaux|saint-denis|courbevoie|nanterre|lille|lyon|marseille|bordeaux|nantes|toulouse|montpellier|n[iî]mes|nice|aix|annecy|grenoble|strasbourg|rennes|avignon|occitanie|bretagne|normandie|provence|auvergne|hauts-de|grand est|nouvelle-aquitaine|pays de la loire",re.I)
IDF=re.compile(r"paris|île-de|ile-de|\bidf\b|levallois|neuilly|boulogne|clichy|issy|puteaux|saint-denis|courbevoie|nanterre|montrouge|pantin|saint-ouen|malakoff|suresnes|rueil",re.I)
def get(u):
    r=urllib.request.Request(u,headers={"User-Agent":"Mozilla/5.0 (compatible; veille-emploi)"})
    with urllib.request.urlopen(r,timeout=15) as f:return f.read().decode("utf-8","replace")
def txt(s):
    s=html.unescape(html.unescape(s or ""));s=re.sub(r"(?i)<li[^>]*>","\n- ",s);s=re.sub(r"(?i)<br\s*/?>|</(p|div|h\d|ul|li)>","\n",s);s=re.sub(r"<[^>]+>","",s).replace("\xa0"," ")
    return re.sub(r"\n\s*\n+","\n\n",re.sub(r"[ \t]+"," ",s)).strip()
def iso(d):return d.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
def p(s):return iso(datetime.fromisoformat(s.replace("Z","+00:00")))
def garder(t):return bool(OUI.search(t)) and not NON.search(t)
def lire(k,s):
    """-> liste (titre, lieu, date, lien, contrat, fonction texte)"""
    if k in("tt","rss"):
        x=get(s if k=="rss" else f"https://{s}.teamtailor.com/jobs.rss");o=[]
        for i in re.findall(r"<item>(.*?)</item>",x,re.S):
            g=lambda n:html.unescape((re.search(rf"<{n}>(.*?)</{n}>",i,re.S) or [0,""])[1]).strip()
            o.append((html.unescape(g("title")),f"{g('tt:city')} {g('tt:country')}".strip(),iso(parsedate_to_datetime(g("pubDate"))),g("link"),"",lambda d=g("description"):txt(d)))
        return o
    if k=="gh":
        return [(j["title"],j["location"]["name"],p(j.get("first_published") or j["updated_at"]),j["absolute_url"],"",lambda i=j["id"]:txt(json.loads(get(f"https://boards-api.greenhouse.io/v1/boards/{s}/jobs/{i}"))["content"])) for j in json.loads(get(f"https://boards-api.greenhouse.io/v1/boards/{s}/jobs"))["jobs"]]
    if k=="lever":
        return [(j["text"],j["categories"].get("location","")+" "+(j.get("country") or ""),iso(datetime.fromtimestamp(j["createdAt"]/1000,timezone.utc)),j["hostedUrl"],j["categories"].get("commitment",""),lambda j=j:j.get("descriptionPlain","")+"\n\n"+"\n\n".join(l["text"]+"\n"+txt(l["content"]) for l in j.get("lists",[]))) for j in json.loads(get(f"https://api.lever.co/v0/postings/{s}?mode=json"))]
    if k=="ashby":
        return [(j["title"],j.get("location","")+" "+" ".join(x.get("location","") for x in j.get("secondaryLocations") or []),p(j["publishedAt"]),j["jobUrl"],j.get("employmentType",""),lambda j=j:j.get("descriptionPlain","")) for j in json.loads(get(f"https://api.ashbyhq.com/posting-api/job-board/{s}"))["jobs"] if j.get("isListed",True)]
    if k=="smart":
        o=[];off=0
        while off<500:
            d=json.loads(get(f"https://api.smartrecruiters.com/v1/companies/{s}/postings?limit=100&country=fr&offset={off}"))
            for j in d["content"]:
                c=" ".join(f.get("valueLabel","") for f in j.get("customField",[]) if "contrat" in f.get("fieldLabel","").lower())
                def de(ref=j["ref"]):
                    a=json.loads(get(ref)).get("jobAd",{}).get("sections",{});return "\n\n".join(txt(v.get("text","")) for v in a.values() if isinstance(v,dict) and v.get("text"))
                o.append((j["name"],j["location"].get("city","")+" "+j["location"].get("region","")+" France",p(j["releasedDate"]),f"https://jobs.smartrecruiters.com/{j['company']['identifier']}/{j['id']}",c,de))
            off+=100
            if off>=d.get("totalFound",0):break
        return o
def ville(l):
    x=[re.sub(r"\s+"," ",y).strip(" ,") for y in l.split(";")];x=[y for y in x if y]
    y=next((y for y in x if IDF.search(y)),next((y for y in x if FR.search(y)),x[0] if x else ""))
    y=re.sub(r",?\s+(France|FR|IDF)$","",re.sub(r",?\s+(France|FR)$","",y)).strip(" ,")
    if re.match(r"(anywhere|remote)",y,re.I):y="À distance"
    return y+(" et autres villes" if len(x)>1 else "")
def contrat(t,c,d):
    x=f"{t} {c}".lower()
    if re.search(r"\bcdd\b|fixed.?term|temporary|déterminée",x) and "indéterminée" not in x:return "CDD"
    if re.search(r"\bcdi\b|permanent|indéterminée",x):return "CDI"
    a,b=bool(re.search(r"\bCDI\b",d)),bool(re.search(r"\bCDD\b",d))
    return "CDI" if a and not b else "CDD" if b and not a else ""
METIERS=["CRM","chargé fidélisation","chargé e-commerce","chargé marketing digital","chef de projet digital","chargé de communication digitale","community manager","relation client bilingue","expérience client","marketing influence","assistant export"]
def offre(i,t,ent,lieu,d,lien,ct,x,src):
    lieu=re.sub(r"^(\d[\dAB]?\d?) - ","",lieu or "France")
    return dict(id=src+":"+str(i),titre=re.sub(r"\s+"," ",t).strip(),entreprise=(ent or "Entreprise non précisée").strip(),secteur="",lieu=lieu,idf=bool(IDF.search(lieu)),date=d,lien=lien,contrat=ct,confirme=bool(SENIOR.search(t)),texte=txt(x)[:7000],source=src)
def francetravail():
    a,b=os.environ.get("FT_CLIENT_ID"),os.environ.get("FT_CLIENT_SECRET")
    if not(a and b):return None
    corps=urllib.parse.urlencode(dict(grant_type="client_credentials",client_id=a,client_secret=b,scope="api_offresdemploiv2 o2dsoffre")).encode()
    with urllib.request.urlopen(urllib.request.Request("https://entreprise.francetravail.fr/connexion/oauth2/access_token?realm=%2Fpartenaire",corps),timeout=15) as f:jeton=json.load(f)["access_token"]
    o=[]
    for m in METIERS:
        u="https://api.francetravail.io/partenaire/offresdemploi/v2/offres/search?"+urllib.parse.urlencode(dict(motsCles=m,publieeDepuis=3,sort=1,range="0-99"))
        with urllib.request.urlopen(urllib.request.Request(u,headers={"Authorization":"Bearer "+jeton,"Accept":"application/json"}),timeout=20) as f:c=f.read()
        for j in (json.loads(c).get("resultats",[]) if c else []):
            if j.get("alternance") or j.get("typeContrat") not in("CDI","CDD") or not garder(j["intitule"]):continue
            og=j.get("origineOffre") or {}
            o.append(offre(j["id"],j["intitule"],(j.get("entreprise") or {}).get("nom"),(j.get("lieuTravail") or {}).get("libelle"),p(j["dateCreation"]),og.get("urlOrigine") or "https://candidat.francetravail.fr/offres/recherche/detail/"+j["id"],j["typeContrat"],j.get("description",""),"France Travail"))
        time.sleep(.4)
    return o
def adzuna():
    a,b=os.environ.get("ADZUNA_APP_ID"),os.environ.get("ADZUNA_APP_KEY")
    if not(a and b) or (datetime.now(timezone.utc).hour%4 and not os.environ.get("ADZUNA_TOUJOURS")):return None
    o=[]
    for m in METIERS:
        d=json.loads(get("https://api.adzuna.com/v1/api/jobs/fr/search/1?"+urllib.parse.urlencode(dict(app_id=a,app_key=b,results_per_page=50,what=m,max_days_old=3,sort_by="date"))))
        for j in d.get("results",[]):
            t=txt(j["title"])
            if not garder(t):continue
            x=txt(j.get("description",""));o.append(offre(j["id"],t,(j.get("company") or {}).get("display_name"),(j.get("location") or {}).get("display_name"),p(j["created"]),j["redirect_url"],"CDI" if j.get("contract_type")=="permanent" else contrat(t,"",x),x,"Adzuna"))
        time.sleep(2.5)
    return o
def une(e):
    n,sec,_,_,f=e;lim=iso(datetime.now(timezone.utc)-timedelta(days=90));o=[]
    for t,l,d,u,c,desc in lire(*f):
        t=re.sub(r"\s+"," ",t).strip()
        if d<lim or not garder(t) or not FR.search(l):continue
        try:x=desc()
        except Exception:x=""
        if re.search(r"\b(stage|alternance) de \d|convention de stage",x[:1500],re.I):continue
        ty=contrat(t,c,x)
        o.append(dict(id=u,titre=t,entreprise=n,secteur=sec,lieu=ville(l),idf=bool(IDF.search(l)),date=d,lien=u,contrat=ty,confirme=bool(SENIOR.search(t)),texte=x[:7000]))
    return o
def main():
    ok=[];ko=[];src=[e for e in E if e[4]]
    ici=Path(__file__).parent;dest=ici/"donnees.js";avant=[]
    if dest.exists():
        try:avant=json.loads(dest.read_text("utf-8").split("=",1)[1].rstrip(";\n"))["offres"]
        except Exception:pass
    with cf.ThreadPoolExecutor(12) as ex:
        fs={ex.submit(une,e):e for e in src}
        for f in cf.as_completed(fs):
            n=fs[f][0]
            try:ok+=f.result()
            except Exception as x:ko.append(n);ok+=[o for o in avant if o["entreprise"]==n];print("Flux indisponible :",n,type(x).__name__,file=sys.stderr)
    if len(ko)==len(src):sys.exit("Aucun flux lisible, donnees.js n'est pas modifié.")
    lus=[]
    for n,f in(("France Travail",francetravail),("Adzuna",adzuna)):
        try:l=f()
        except Exception as x:l=None;print("Service indisponible :",n,type(x).__name__,file=sys.stderr)
        if l is None:l=[o for o in avant if o.get("source")==n and o["date"]>iso(datetime.now(timezone.utc)-timedelta(days=4))]
        if l:lus.append(n)
        ok+=l
    vu=set();u=[]
    for o in ok:
        k=re.sub(r"\W+","",re.sub(r"\(.*?\)|\b[hf]\s?/\s?[hf]\b","",o["titre"].lower())+o["entreprise"].lower()+o["lieu"].lower()[:8])
        if o.get("source") and k in vu:continue
        vu.add(k);u.append(o)
    ok=u
    ok=sorted({o["id"]:o for o in ok}.values(),key=lambda o:o["date"],reverse=True)
    d=dict(maj=iso(datetime.now(timezone.utc)),suivies=len(src),sources=lus,entreprises=[dict(nom=e[0],secteur=e[1],texte=e[2],site=e[3],veille=bool(e[4])) for e in E],offres=ok)
    dest.write_text("window.JASMIN_DONNEES="+json.dumps(d,ensure_ascii=False).replace("</","<\\/")+";\n","utf-8")
    print(f"{len(ok)} offres, {len(src)-len(ko)}/{len(src)} flux lus")
if __name__=="__main__":main()
