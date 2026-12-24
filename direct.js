"use strict";
/* ---------- Actualisation en direct : le navigateur lit les flux publics des sites carrières ---------- */
const OFF_K="jasmine-offres",CON_K="jasmine-connues",NEUVES=new Set();let actu=null;
const lsGet=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(_){return d}},lsSet=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(_){}};
const texte=s=>{const lire=x=>new DOMParser().parseFromString(x,"text/html");let t=s||"";if(/&lt;/.test(t))t=lire(t).documentElement.textContent;t=t.replace(/<li[^>]*>/gi,"\n- ").replace(/<br\s*\/?>|<\/(p|div|h\d|ul|li)>/gi,"\n$&");return lire(t).body.textContent.replace(/\u00a0/g," ").replace(/[ \t]+/g," ").replace(/\n\s*\n+/g,"\n\n").trim()};
async function charge(u,brut){const r=await fetch(u,{cache:"no-store",signal:AbortSignal.timeout(15000)});if(!r.ok)throw Error(r.status);return brut?r.text():r.json()}
const LIRE={
 async tt(s){return LIRE.rss(`https://${s}.teamtailor.com/jobs.rss`)},
 async rss(u){const x=new DOMParser().parseFromString(await charge(u,true),"text/xml"),g=(i,n)=>i.getElementsByTagName(n)[0]?.textContent.trim()||"";if(x.querySelector("parsererror"))throw Error("rss");return[...x.getElementsByTagName("item")].map(i=>[g(i,"title"),`${g(i,"tt:city")} ${g(i,"tt:country")}`.trim(),g(i,"pubDate"),g(i,"link"),"",()=>texte(g(i,"description"))])},
 async gh(s){const b=`https://boards-api.greenhouse.io/v1/boards/${s}/jobs`;return(await charge(b)).jobs.map(j=>[j.title,j.location?.name||"",j.first_published||j.updated_at,j.absolute_url,"",async()=>texte((await charge(b+"/"+j.id)).content)])},
 async lever(s){return(await charge(`https://api.lever.co/v0/postings/${s}?mode=json`)).map(j=>[j.text,(j.categories?.location||"")+" "+(j.country||""),j.createdAt,j.hostedUrl,j.categories?.commitment||"",()=>(j.descriptionPlain||"")+"\n\n"+(j.lists||[]).map(l=>l.text+"\n"+texte(l.content)).join("\n\n")])},
 async ashby(s){return(await charge(`https://api.ashbyhq.com/posting-api/job-board/${s}`)).jobs.filter(j=>j.isListed!==false).map(j=>[j.title,[j.location,...(j.secondaryLocations||[]).map(x=>x.location)].join(" "),j.publishedAt,j.jobUrl,j.employmentType||"",()=>j.descriptionPlain||""])},
 async recruitee(s){return(await charge(`https://${s}.recruitee.com/api/offers/`)).offers.map(j=>[j.title,`${j.city||""} ${j.country||""}`,(j.published_at||j.created_at||"").replace(" UTC","Z").replace(" ","T"),j.careers_url,"",()=>texte((j.description||"")+(j.requirements||""))])}};
function ctr(t,c,d){const x=(t+" "+c).toLowerCase();if(/\bcdd\b|fixed.?term|temporary|déterminée/.test(x)&&!x.includes("indéterminée"))return"CDD";if(/\bcdi\b|permanent|indéterminée/.test(x))return"CDI";const a=/\bCDI\b/.test(d),b=/\bCDD\b/.test(d);return a&&!b?"CDI":b&&!a?"CDD":""}
async function unFlux([nom,sec,k,s],R,anciens){const lim=Date.now()-90*864e5,o=[];for(const[t0,l,d,u,c,desc]of await LIRE[k](s)){const t=(t0||"").replace(/\s+/g," ").trim(),dt=new Date(d);if(isNaN(dt)||dt<lim||!url(u)||!R.oui.test(t)||R.non.test(t)||!R.fr.test(l))continue;let x=anciens.get(u)?.texte;if(!x)try{x=await desc()}catch(_){x=""}
  if(/\b(stage|alternance) de \d|convention de stage/i.test(x.slice(0,1500)))continue;
  const vl=anciens.get(u)?.lieu||(/^(anywhere|remote)/i.test(l)?"À distance":l.replace(/,?\s+(France|FR|IDF)$/,"").replace(/\s+/g," ").trim().slice(0,60));
  o.push({id:u,titre:t,entreprise:nom,secteur:sec,lieu:vl,idf:R.idf.test(l),date:dt.toISOString(),lien:u,contrat:ctr(t,c,x),confirme:R.senior.test(t),texte:x.slice(0,6000)})}return o}
async function actualiser(auto){if(actu||DEMO)return;const F=D.flux||[],R=Object.fromEntries(Object.entries(D.filtres||{}).map(([k,v])=>[k,new RegExp(v,"i")]));if(!F.length)return;
 actu={n:0,total:F.length};peindreActu();const anciens=new Map(D.offres.map(o=>[o.id,o])),connues=new Set(lsGet(CON_K,null)||D.offres.map(o=>o.id)),lus=new Set(),res=[];let i=0;
 await Promise.all(Array.from({length:10},async()=>{while(i<F.length){const f=F[i++];try{res.push(...await unFlux(f,R,anciens));lus.add(f[0])}catch(_){}actu.n++;peindreActu()}}));
 const ok=lus.size;if(ok){const garde=D.offres.filter(o=>!lus.has(o.entreprise)||o.source);D.offres=[...new Map([...garde,...res].map(o=>[o.id,o])).values()].sort((a,b)=>b.date.localeCompare(a.date));D.maj=new Date().toISOString();
  NEUVES.clear();D.offres.forEach(o=>{if(!connues.has(o.id))NEUVES.add(o.id);connues.add(o.id)});lsSet(CON_K,[...connues].slice(-3000));lsSet(OFF_K,{maj:D.maj,offres:D.offres.filter(o=>!o.source)})}
 actu=null;const n=feed().filter(o=>NEUVES.has(o.id)).length;
 if(!saisie()&&["today","offers","team"].includes(view))keep();else peindreActu();
 if(!ok)toast("Les sites ne répondent pas. Vérifie ta connexion, puis réessaie.");else if(n)toast(`${n} nouvelle${n>1?"s":""} offre${n>1?"s":""} pour toi`);else if(!auto)toast("C'est à jour. Pas de nouvelle offre depuis ta dernière visite.")}
const etatActu=()=>actu?`Masis lit les sites : ${actu.n} sur ${actu.total}`:D.maj?`Offres relues ${ago(D.maj)}`:"";
const boutonActu=()=>`<div class="actu ${actu?"tourne":""}"><button class="btn alt small" data-act="actualiser" ${actu?"disabled":""}><svg viewBox="-13 -13 26 26" aria-hidden="true">${[0,72,144,216,288].map(r=>`<ellipse cy="-6.500" rx="3.400" ry="5.600" transform="rotate(${r})"/>`).join("")}</svg><span>Actualiser</span></button><span class="actu-t" role="status">${etatActu()}</span></div>`;
function peindreActu(){document.querySelectorAll(".actu").forEach(x=>{x.classList.toggle("tourne",!!actu);x.querySelector("button").disabled=!!actu;x.querySelector(".actu-t").textContent=etatActu()})}
function reprendreOffres(){const l=lsGet(OFF_K,null);if(l&&Array.isArray(l.offres)&&l.maj>(D.maj||"")){const noms=new Set((D.flux||[]).map(f=>f[0]));D.offres=[...l.offres.filter(o=>o&&noms.has(o.entreprise)&&Date.now()-new Date(o.date)<90*864e5),...D.offres.filter(o=>o.source)].sort((a,b)=>b.date.localeCompare(a.date));D.maj=l.maj}}
const perimees=()=>!D.maj||Date.now()-new Date(D.maj)>4*36e5;

/* ---------- Coffre : téléphone et ordinateur partagent les mêmes données, chiffrées ---------- */
const LIEN_K="jasmine-lien",COFFRE="https://api.github.com/repos/Naahiri/jasmine-coffre/contents/jasmine.enc";
const VITRINE=new URLSearchParams(location.search).has("demo");let lien=VITRINE?{t:"",k:""}:lsGet(LIEN_K,null),synchroEtat=VITRINE?"ok":"",enCours=false,encore=false,minut;
const saisie=()=>/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName||"");
const versB64=u=>{let s="";for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)},deB64=s=>Uint8Array.from(atob(s.replace(/\s/g,"")),c=>c.charCodeAt(0));
const flux=(u,T)=>new Response(new Blob([u]).stream().pipeThrough(T)).arrayBuffer().then(b=>new Uint8Array(b));
const cle=k=>crypto.subtle.importKey("raw",deB64(k),"AES-GCM",false,["encrypt","decrypt"]);
async function chiffrer(o,k){const iv=crypto.getRandomValues(new Uint8Array(12)),z=await flux(new TextEncoder().encode(JSON.stringify(o)),new CompressionStream("gzip")),c=new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv},await cle(k),z)),r=new Uint8Array(12+c.length);r.set(iv);r.set(c,12);return versB64(r)}
async function dechiffrer(s,k){const u=deB64(s),z=new Uint8Array(await crypto.subtle.decrypt({name:"AES-GCM",iv:u.slice(0,12)},await cle(k),u.slice(12)));return JSON.parse(new TextDecoder().decode(await flux(z,new DecompressionStream("gzip"))))}
const empreinte=o=>{const{lastBackup,...x}=o;return JSON.stringify(x,(k,v)=>v&&typeof v==="object"&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).sort((a,b)=>a[0]<b[0]?-1:1)):v)};
const appel=(o={})=>fetch(COFFRE,{cache:"no-store",...o,headers:{Authorization:"Bearer "+lien.t,Accept:"application/vnd.github+json",...(o.body?{"Content-Type":"application/json"}:{})}});
function dire(e){synchroEtat=e;const x=$("#etat");if(x){x.className=e;x.textContent={ok:"À jour partout",va:"Synchronisation",hors:"Hors connexion",cle:"À relier de nouveau"}[e]||"";x.hidden=!lien||!e}}
async function synchro(){if(DEMO||!lien)return;if(enCours){encore=true;return}enCours=true;dire("va");try{for(let i=0;i<5;i++){encore=false;const r=await appel();let sha,loin=null;
   if(r.ok){const j=await r.json();sha=j.sha;try{loin=await dechiffrer(j.content,lien.k)}catch(_){dire("cle");return}}else if(r.status!==404){dire([401,403].includes(r.status)?"cle":"hors");return}else if(!(await fetch(COFFRE.replace("/contents/jasmine.enc",""),{cache:"no-store",headers:{Authorization:"Bearer "+lien.t}})).ok){dire("cle");return}
   if(loin){const av=empreinte(S);fusion(loin);ecrire();if(empreinte(S)!==av&&!saisie())keep();if(empreinte(S)===empreinte(merge(loin)))break}
   const w=await appel({method:"PUT",body:JSON.stringify({message:"Mise à jour",content:await chiffrer(S,lien.k),...(sha?{sha}:{})})});
   if(w.ok){if(encore)continue;break}if(![409,422].includes(w.status)){dire([401,403].includes(w.status)?"cle":"hors");return}await new Promise(z=>setTimeout(z,400+Math.random()*900))}
  dire("ok")}catch(_){dire("hors")}finally{enCours=false;if(encore)planifier()}}
function planifier(){if(DEMO||!lien)return;clearTimeout(minut);minut=setTimeout(synchro,3000)}
const coder=l=>"JAS1."+btoa(JSON.stringify(l)).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,""),decoder=c=>{const m=(c||"").match(/JAS1\.([\w-]+)/);if(!m)return null;try{const l=JSON.parse(atob(m[1].replace(/-/g,"+").replace(/_/g,"/")));return l.t&&l.k?{t:String(l.t),k:String(l.k)}:null}catch(_){return null}};
async function relier(l){const av=lien;lien=l;await synchro();if(synchroEtat==="ok"){lsSet(LIEN_K,l);return true}const e=synchroEtat;lien=av;dire(av?"ok":"");toast(e==="cle"?"Ce code n'ouvre pas le coffre. Vérifie que tu l'as copié en entier.":"Pas de connexion pour le moment. Réessaie dans un instant.");return false}
function vLien(){return`<section class="sec stack" id="backup"><h2>Téléphone et ordinateur</h2>${lien?`<p class="lie"><i aria-hidden="true"></i>${synchroEtat==="cle"?"Cet appareil doit être relié de nouveau.":"Tes appareils sont reliés. Ce que tu fais ici apparaît aussi sur l'autre."}</p><div class="row"><button class="btn alt small" data-act="montrercode">Relier un autre appareil</button><button class="link" data-act="delier">Détacher cet appareil</button></div><div id="codebox"></div>`:`<p class="muted">Relie ton téléphone et ton ordinateur une seule fois : tes candidatures suivront toutes seules. Elles sont chiffrées, toi seule peux les lire.</p><div><label for="code">Code de liaison</label><textarea id="code" rows="2" autocomplete="off" spellcheck="false"></textarea></div><button class="btn small" data-act="relier">Relier cet appareil</button>
  <details><summary>Je n'ai pas encore de code</summary><div class="stack"><p>À faire une seule fois, par la personne qui gère le site. <a href="https://github.com/settings/personal-access-tokens/new?name=Jasmine&target_name=Naahiri&expires_in=366&contents=write" target="_blank" rel="noopener">Crée une clé GitHub</a> limitée au dépôt « jasmine-coffre », avec la permission « Contents » en lecture et écriture. Elle dure un an.</p><div><label for="cleg">Clé GitHub</label><input type="password" id="cleg" autocomplete="off"></div><button class="btn alt small" data-act="creercode">Créer le code</button></div></details>`}
 <details><summary>Garder une copie dans un fichier</summary><div class="row"><button class="btn alt small" data-act="export">Enregistrer mon fichier</button><button class="btn alt small" data-act="import">Ouvrir mon fichier</button></div></details></section>`}
Object.assign(A2,{theme(x){if(DEMO)return;const v=Theme.actif()==="sombre"?"clair":"sombre",k=x?.k||(v===Theme.auto()?"auto":v);changerTheme(k)},actualiser:()=>actualiser(false),
 async relier(){const l=decoder($("#code").value);if(!l)return toast("Ce code semble incomplet. Il commence par JAS1.");if(await relier(l)){go("today");toast("C'est relié. Tout est là.")}},
 async creercode(){const t=$("#cleg").value.trim();if(t.length<20)return toast("Colle la clé GitHub en entier.");if(await relier({t,k:versB64(crypto.getRandomValues(new Uint8Array(32)))})){keep();A2.montrercode();$("#backup").scrollIntoView()}},
 montrercode(){if(DEMO)return;$("#codebox").innerHTML=`<div class="qui-box stack"><p>Sur l'autre appareil, ouvre Jasmine, puis « Relier mes appareils », et colle ce code. Garde-le secret, comme un mot de passe.</p><textarea rows="3" readonly aria-label="Code de liaison">${h(coder(lien))}</textarea><button class="btn small" data-act="copiercode">Copier le code</button></div>`},
 async copiercode(){toast(await copy(coder(lien))?"Code copié":"La copie a échoué.")},
 delier(){if(DEMO||!confirm("Détacher cet appareil ? Tes données restent ici, mais ne suivront plus."))return;lien=null;localStorage.removeItem(LIEN_K);dire("");keep()}});

/* ---------- Mode clair ou sombre ---------- */
const vTheme=()=>`<section class="sec stack" id="apparence"><h2>Apparence</h2><div class="seg" role="group" aria-label="Apparence">${[["auto","Automatique"],["clair","Clair"],["sombre","Sombre"]].map(([k,l])=>`<button data-act="theme" data-k="${k}" aria-pressed="${(DEMO?"auto":Theme.choix())===k}">${l}</button>`).join("")}</div><p class="muted">Automatique : Jasmine suit ton appareil, et passe en sombre de 20 h à 7 h.</p></section>`;
function changerTheme(k){Theme.poser(k);if(view==="profile")document.querySelectorAll("#apparence button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.k===Theme.choix()))}

/* ---------- Ambiance ---------- */
const CALME=matchMedia("(prefers-reduced-motion:reduce)").matches;
function fete(n=26){if(CALME)return;const b=document.createElement("div");b.className="fete";b.setAttribute("aria-hidden","true");for(let i=0;i<n;i++){const p=document.createElement("i");p.style.cssText=`left:${Math.random()*100}%;--x:${(Math.random()*160-80).toFixed(0)}px;--r:${(Math.random()*720-360).toFixed(0)}deg;--t:${(2.4+Math.random()*1.8).toFixed(2)}s;--d:${(Math.random()*.7).toFixed(2)}s;--s:${(.6+Math.random()*.9).toFixed(2)};background:${["#fff","#ffc2cc","#e0203c","#f5bd4f"][i%4]}`;b.append(p)}document.body.append(b);setTimeout(()=>b.remove(),5200)}
function mot(){const s=S.apps.filter(a=>!a.example),T=today(),iv=s.find(a=>a.stage==="interview"&&a.interviewAt?.slice(0,10)>=T),env=s.filter(a=>a.sentAt),sem=env.filter(a=>a.sentAt>=weekStart()).length,j=Math.floor(Date.now()/864e5),au=l=>l[j%l.length];
 if(s.some(a=>a.accepte))return"Tu as dit oui. Cette branche, c'est toi qui l'as fait fleurir.";
 if(s.some(a=>a.courrier))return"Une réponse est arrivée. On la regarde ensemble.";
 if(s.some(a=>a.fin==="refus"&&a.finLe===T))return"Un refus, ça pique. Tu peux t'arrêter là pour aujourd'hui, ta branche t'attend.";
 if(s.some(a=>a.stage==="offer"))return"Une grenade sur ta branche. Prends le temps d'en profiter avant de décider.";
 if(iv)return`Ton entretien${iv.entreprise?" chez "+iv.entreprise:""} approche. Sevan peut t'entraîner dix minutes, à ton rythme.`;
 if(env.some(a=>a.sentAt===T))return"Tu as envoyé une candidature aujourd'hui. Le reste peut attendre demain.";
 if(sem>=S.goal)return"Ton objectif de la semaine est atteint. Tu as le droit de souffler.";
 if(aRelire().length)return au(["Un dossier t'attend, déjà écrit. Il ne manque que ton regard.","Relis à voix haute : si ça te ressemble, c'est bon."]);
 if(env.length)return au(["Les réponses prennent souvent du temps. Le silence ne dit rien de ta valeur.","Une bonne candidature vaut mieux que cinq faites à la hâte.","Chaque fleur de ta branche est un pas que tu as vraiment fait.","Tu peux avancer un peu, puis t'arrêter. Tout est gardé."]);
 return au(["On commence doucement : une seule chose à faire aujourd'hui.","Ton parcours est plus riche que tu ne le crois. On va le montrer ensemble.","Pas besoin de tout faire. Choisis une offre qui te fait envie."])}
function demarrer(){dire(synchroEtat);if(DEMO)return;const m=location.hash.match(/^#lien=(.+)/);if(m){const l=decoder(decodeURIComponent(m[1]));history.replaceState(null,"",location.pathname);if(l&&confirm("Relier cet appareil à Jasmine ?"))relier(l).then(ok=>{if(ok){go("today");toast("C'est relié. Tout est là.")}})}
 else synchro();if(perimees())setTimeout(()=>actualiser(true),900);
 document.addEventListener("visibilitychange",()=>{if(document.hidden){if(minut){clearTimeout(minut);synchro()}}else{synchro();if(perimees())actualiser(true)}});addEventListener("online",synchro);
 setInterval(()=>{if(!document.hidden){synchro();if(perimees())actualiser(true)}},45000)}
