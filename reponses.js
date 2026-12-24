"use strict";
/* Les messages reçus : reconnaître, répondre, passer à la suite. Et l'écriture de plusieurs dossiers à la fois. */
const OU="Dans ta boîte mail, ouvre leur message, touche « Répondre », colle, relis, puis envoie.";
const coller=(id)=>`<button class="btn alt small" data-act="coller" data-t="${id}">Coller</button>`;
const RECU={
 accuse:["Bien reçu","Un accusé de réception. Tu n'as rien à répondre."],
 echange:["On veut me parler","Un appel, une visio ou un entretien. Bravo ! Réponds dans la journée si tu peux."],
 test:["Un test à faire","Vérifie la date limite et la durée. Tu peux demander des précisions, c'est bien vu."],
 info:["On me demande quelque chose","Un document, une disponibilité, un salaire. Réponds simplement, point par point."],
 attente:["Ils réfléchissent encore","Ton dossier est toujours en jeu. On décale la relance."],
 manque:["Appel manqué","Rappelle au calme, avec l'annonce sous les yeux. Si personne ne répond, envoie ce message."],
 report:["Rendez-vous déplacé ou annulé","Ça arrive souvent et ce n'est pas mauvais signe."],
 offre:["On me propose le poste","Remercie, demande la proposition par écrit, et prends le temps de la lire."],
 refus:["Un refus","On le note ensemble, puis on passe à la suite."],
 autre:["Je ne sais pas","Gemini peut lire le message avec toi et te dire ce qu'on attend."]};
function classer(t){const x=(t||"").toLowerCase().replace(/’/g,"'"),r=p=>p.test(x);if(!x.trim())return"";
 if(r(/sans (?:réponse|retour|nouvelles?) de notre part/)&&!r(/malheureusement.{0,80}(?:pas|suite)/))return"accuse";
 if(r(/(?:ne |n'|pas ).{0,40}(?:donn|réserv)\w*.{0,30}suite|pas (?:été )?reten|pas .{0,20}suite favorable|(?:regret|désolés?).{0,60}(?:informer|annoncer|candidature)|autres? (?:candidat|profil)|poste (?:a été|est) pourvu|correspond(?:ait|ent)? (?:davantage|plus)|not (?:be )?(?:moving|proceed)|unfortunately|other candidates/))return"refus";
 if(r(/(?:rendez-vous|entretien|échange).{0,60}(?:report|décal|annul|déplac)|(?:report|décal|annul|déplac)\w*.{0,60}(?:rendez-vous|entretien|échange)/))return"report";
 if(r(/promesse d'embauche|proposition d'embauche|vous proposer (?:le|ce) poste|rejoindre (?:notre|l')\s?équipe en|contrat de travail|job offer|pleased to offer/))return"offre";
 if(r(/\btest\b|étude de cas|cas pratique|mise en situation|exercice|case study/))return"test";
 if(r(/vos disponibilités|êtes-vous disponible|seriez-vous disponible|créneau|visio|google meet|teams\.microsoft|zoom\.us|calendly|convi(?:er|ons|e)|vous rencontrer|échange(?:r)? (?:téléphonique|avec vous|par téléphone)|proposer un (?:entretien|échange|rendez)|your availability|schedule/))return"echange";
 if(r(/(?:pouvez|pourriez|merci de)(?:-vous)?.{0,40}(?:transmettre|envoyer|préciser|communiquer|indiquer|compléter)|prétentions|pièces? (?:manquante|complémentaire)/))return"info";
 if(r(/toujours (?:à l'étude|en cours)|en cours d'(?:étude|analyse|examen).{0,60}(?:reviendr|revenir)|processus.{0,30}en cours/)&&!r(/bien reçu/))return"attente";
 if(r(/bien reçu|accus(?:é|ons) (?:de )?réception|merci (?:pour|de) votre candidature|étudi(?:er|ée|ons)|thank you for applying|received your application/))return"accuse";
 return"autre"}
const MOIS=["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"];
function dateDans(t){const m=(t||"").toLowerCase().match(/(\d{1,2})(?:er)?\s+(janvier|f[ée]vrier|mars|avril|mai|juin|juillet|ao[ûu]t|septembre|octobre|novembre|d[ée]cembre)(?:\s+(20\d\d))?(?:.{0,25}?\b(\d{1,2})\s?(?:h|:)\s?(\d\d)?)?/);let j,mo,a,H,M;if(m){j=+m[1];mo=MOIS.findIndex(x=>cleNom(x)===cleNom(m[2]));a=m[3];H=m[4];M=m[5]}else{const n=(t||"").match(/\b(\d{1,2})\/(\d{1,2})(?:\/(20\d\d))?(?:.{0,25}?\b(\d{1,2})\s?[h:]\s?(\d\d)?)?/);if(!n)return"";j=+n[1];mo=n[2]-1;a=n[3];H=n[4];M=n[5]}
 if(H===undefined||+H>23||j>31||mo<0||mo>11)return"";const p=x=>String(x).padStart(2,"0");let y=+a||new Date().getFullYear(),d=`${y}-${p(mo+1)}-${p(j)}`;if(!a&&d<today())d=`${y+1}-${p(mo+1)}-${p(j)}`;const r=`${d}T${p(H)}:${p(M||0)}`;return isNaN(new Date(r))?"":r}
const ouverts=()=>S.apps.filter(a=>["sent","interview","offer"].includes(a.stage)&&!a.accepte);
function trouver(t){const x=" "+cleNom(t)+" ";return ouverts().filter(a=>cleNom(a.entreprise).length>2&&x.includes(" "+cleNom(a.entreprise)+" ")).sort((a,b)=>b.entreprise.length-a.entreprise.length)[0]}

let rp={};
const nouveau=(o={})=>{rp={id:"",txt:"",k:"",ok:"oui",at:"",lieu:"",qui:"",type:"",...o}};
function repTxt(a){if(rp.rep!==undefined)return rp.rep;const f=`\n\nBien cordialement,\n${signe()}${S.profile.tel?"\n"+S.profile.tel:""}`,q=rp.at?" "+(rp.at.length>10?"le "+nice(rp.at):""):"";
 switch(rp.k){
 case"echange":return rp.ok==="oui"?`Bonjour,\n\nMerci pour votre message, je suis ravie de pouvoir échanger avec vous. ${rp.at?`Je vous confirme ma présence${q}.`:"Je suis disponible [propose deux ou trois créneaux]."}\n\nN'hésitez pas à me dire si je dois préparer quelque chose.${f}`:`Bonjour,\n\nMerci pour votre message, votre proposition me fait très plaisir. Je ne suis pas disponible à ce moment-là. Serait-il possible d'échanger plutôt [propose deux ou trois créneaux] ?\n\nJe m'adapterai au mieux.${f}`;
 case"test":return`Bonjour,\n\nMerci, j'ai bien reçu le test et je m'y mets avec plaisir. Pouvez-vous me confirmer la date de retour attendue et le format que vous préférez ?${f}`;
 case"info":return`Bonjour,\n\nMerci pour votre message. Voici les éléments demandés :\n\n[réponds ici, point par point]\n\nJe reste disponible si vous avez besoin d'autre chose.${f}`;
 case"attente":return`Bonjour,\n\nMerci d'avoir pris le temps de me tenir au courant. Le poste m'intéresse toujours autant, et je reste disponible pour en parler.${f}`;
 case"manque":return`Bonjour,\n\nVous avez essayé de me joindre au sujet de ma candidature${a?.poste?" au poste de "+a.poste:""}, merci beaucoup. Je suis disponible [indique deux moments]${S.profile.tel?`, au ${S.profile.tel}`:""}.${f}`;
 case"report":return`Bonjour,\n\nMerci de m'avoir prévenue, il n'y a aucun souci. ${rp.at?`Je vous confirme ma présence${q}.`:"Je reste disponible, dites-moi quel créneau vous conviendrait."}${f}`;
 case"offre":return`Bonjour,\n\nMerci beaucoup, cette proposition me fait très plaisir. Pouvez-vous me l'envoyer par écrit, avec le salaire, le type de contrat et la date de début ? Je la lirai attentivement et je reviens vers vous rapidement.${f}`}
 return""}
function vReponse(){const a=get(rp.id),L=ouverts().slice().reverse(),k=rp.k,R=RECU[k],t=repTxt(a),rdv=["echange","test","report"].includes(k);
 const c=(x,l,ph="",ty="text")=>`<div><label for="rp-${x}">${l}</label><input type="${ty}" id="rp-${x}" data-rp="${x}" value="${h(rp[x])}" placeholder="${ph}"></div>`;
 return`<button class="link" data-act="go" data-v="${a?"app":"today"}">Retour</button><div class="stack fin"><h1>Tu as reçu une réponse</h1>${aide(17)}<p class="lead">Colle leur message : Jasmine reconnaît de quoi il s'agit et prépare la suite. Pour un appel, choisis directement ci-dessous.</p>
 <div><label for="rp-txt">Leur message</label><textarea id="rp-txt" data-rp="txt" rows="5">${h(rp.txt)}</textarea></div><div class="row">${coller("rp-txt")}<button class="btn small" data-act="lirereponse">Reconnaître ce message</button></div>
 <div><label for="rp-id">Pour quelle candidature ?</label><select id="rp-id" data-rp="id"><option value="">À choisir</option>${L.map(x=>`<option value="${h(x.id)}" ${x.id===rp.id?"selected":""}>${h([x.entreprise,name(x)].filter(Boolean).join(", "))}</option>`).join("")}</select>${L.length?"":`<p class="hint">Aucune candidature envoyée pour le moment.</p>`}</div>
 <div class="chips" role="group" aria-label="Type de réponse">${Object.entries(RECU).map(([x,v])=>`<button class="chip" data-act="typereponse" data-k="${x}" aria-pressed="${k===x}">${v[0]}</button>`).join("")}</div>
 ${R?`<section class="qui-box stack" id="suite"><h2>${R[0]}</h2><p>${R[1]}</p>
 ${rdv?`${k==="echange"?`<div class="chips"><button class="chip" data-act="rpok" data-k="oui" aria-pressed="${rp.ok==="oui"}">Ça me va</button><button class="chip" data-act="rpok" data-k="autre" aria-pressed="${rp.ok==="autre"}">Proposer un autre moment</button></div>`:""}<div class="grid2">${k==="echange"?`<div><label for="rp-type">C'est</label><select id="rp-type" data-rp="type">${["appel","entretien","final"].map(x=>`<option value="${x}" ${rp.type===x?"selected":""}>${TYPES[x]}</option>`).join("")}</select></div>`:""}${c("at",k==="test"?"À rendre avant":"Date et heure, si tu l'as","","datetime-local")}${k==="test"?"":c("lieu","Adresse ou lien visio")+c("qui","Avec qui ?","Nom et rôle")}</div>`:""}
 ${t?`<div><label for="rp-rep">Ta réponse, prête à envoyer</label><textarea id="rp-rep" data-rp="rep" rows="10">${h(t)}</textarea></div><p class="hint">${OU}</p><div class="row"><button class="btn" data-act="copierreponse">Copier la réponse</button><button class="btn alt" data-act="gemreponse">L'adapter avec Gemini</button></div>`:k==="autre"?`<div class="row"><button class="btn" data-act="gemreponse">Demander à Gemini</button></div>`:""}
 <div class="row"><button class="btn gold" data-act="traiter">${{accuse:"C'est noté",echange:"Ajouter à mon parcours",test:"Ajouter le test à mon parcours",info:"J'ai répondu",attente:"Décaler la relance",manque:"Noter cet appel",report:"Mettre à jour le rendez-vous",offre:"Passer à la décision",refus:"Noter ce refus",autre:"Garder ce message"}[k]}</button></div></section>`:""}</div>`}
const promptReponse=a=>`Voici un message reçu ${a?`après ma candidature pour ${duPoste(a)}${chez(a)}`:"après une candidature"}.

LE MESSAGE
${rp.txt||"(je n'ai pas le texte, c'était au téléphone)"}

${who(a)}
${a?.rdv?.length?"\nDÉJÀ PASSÉ\n"+a.rdv.map(r=>TYPES[r.type]+(r.at?", "+nice(r.at):"")).join("\n")+"\n":""}
1) Dis-moi en deux phrases ce que cette personne attend de moi, et pour quand.
2) Écris ma réponse, courte et chaleureuse. ${NATUREL} N'invente rien : si une information manque (créneau, salaire, document), pose-moi la question d'abord.`;

/* ---------- Faire le point sur tous les mails ---------- */
const NOMSREP={accuse:"accusé",echange:"échange",test:"test",info:"demande",attente:"attente",report:"report",offre:"proposition",refus:"refus"};
const promptCourrier=()=>{const l=ouverts().filter(a=>a.entreprise).slice(-60);return`@Gmail Cherche dans ma boîte mail, spams compris si tu peux, les réponses reçues ces 14 derniers jours à mes candidatures. Lis seulement les messages liés à ces candidatures :
${l.map(a=>`${a.entreprise}${a.poste?" | "+a.poste:""}${a.sentAt?" | envoyée le "+a.sentAt:""}`).join("\n")}

Donne le résultat ainsi, une réponse par ligne, la plus récente seulement pour chaque candidature, sans rien ajouter avant ni après :
[REPONSES]
Entreprise | Poste | Type | Date du message (AAAA-MM-JJ) | Rendez-vous ou date limite (AAAA-MM-JJ HH:MM) | L'essentiel du message en deux phrases
Type : ${Object.values(NOMSREP).map(x=>`« ${x} »`).join(", ")}.
Écris « ? » quand une information manque. N'invente rien. S'il n'y a aucune réponse, laisse la rubrique vide.`};
function lireCourrier(t){const i=t.search(/\\?\[\s*R[ÉE]PONSES\s*\\?\]/i),o=[];for(const l of(i<0?t:t.slice(i)).split("\n")){const c=l.replace(/^[\s|*•-]+|[\s|]+$/g,"").split("|").map(x=>x.trim().replace(/^\*+|\*+$/g,""));if(c.length<5||!c[0]||/^entreprise$|^:?-{2}/i.test(c[0]))continue;const n=cleNom(c[2]),k=Object.entries(NOMSREP).find(([,v])=>n.includes(cleNom(v)))?.[0]||(/entretien|appel/.test(n)?"echange":"autre"),m=(c[4]||"").match(/(\d{4}-\d\d-\d\d)[ T](\d\d:\d\d)/),cand=ouverts().filter(a=>cleNom(a.entreprise)===cleNom(c[0])),a=cand.find(x=>cleNom(x.poste)===cleNom(c[1]))||cand.at(-1);o.push({a,k,at:m?m[1]+"T"+m[2]:"",le:/^\d{4}-\d\d-\d\d$/.test(c[3])?c[3]:"",txt:(c.slice(5).join(" ")||"").replace(/^\?$/,"").slice(0,800),e:c[0]})}return o}
function boiteMail(){const n=ouverts().length;return n?`<section class="tour stack" style="margin-top:20px"><h2>Des réponses ?</h2><p>Jasmine ne lit pas tes mails. Quand une réponse arrive, dis-le-lui : elle prépare la suite.</p><button class="btn" data-act="recu">J'ai reçu une réponse</button><button class="link" data-act="go" data-v="courrier">Faire le point sur tous mes mails</button></section>`:""}
function vCourrier(){const l=S.apps.filter(a=>a.courrier);return`<button class="link" data-act="go" data-v="today">Retour à l'accueil</button><div class="stack fin"><h1>Le point sur tes mails</h1><p class="lead">Gemini relève les réponses à toutes tes candidatures d'un coup. Une ou deux fois par semaine suffit.</p>
 <ol class="steps"><li><div class="num" aria-hidden="true">1</div><div class="stack"><h2>Demande à Gemini</h2><p>Touche le bouton, puis dans Gemini, ${PASTE} et envoie. La première fois, il demande l'accès à Gmail : c'est à toi de choisir.</p><div class="row"><button class="btn" data-act="askcourrier">Copier et ouvrir Gemini</button></div></div></li><li><div class="num" aria-hidden="true">2</div><div class="stack"><h2>Rapporte sa réponse</h2><textarea id="courrep" rows="4" aria-label="Réponse de Gemini"></textarea><div class="row">${coller("courrep")}<button class="btn" data-act="savecourrier">Ranger les réponses</button></div></div></li></ol>
 ${l.length?`<section><h2>À traiter</h2><ul class="list">${l.map(a=>`<li><div class="t"><b>${h(a.entreprise||name(a))} : ${RECU[a.courrier.k][0].toLowerCase()}</b><span>${h(a.courrier.txt)}</span></div><button class="btn small" data-act="voircourrier" data-id="${h(a.id)}">Voir</button></li>`).join("")}</ul></section>`:""}<p class="hint">Gemini peut en manquer. Jette aussi un œil à tes spams de temps en temps.</p></div>`}

/* ---------- Plusieurs dossiers d'un coup ---------- */
const LOT=3,code=a=>a.id.slice(-5).toUpperCase().replace(/[^A-Z0-9]/g,"0").padStart(5,"0");
const pretsLot=()=>aEcrire().filter(a=>!a.example&&!a.court&&!enAnglais(a)&&(a.kind==="spontanee"||(a.annonce||"").length>=60)).slice(0,LOT);
const barLot=()=>{const n=aEcrire().filter(a=>!a.example).length;return n>1?`<div class="qui-box row between" style="margin:18px 0"><p><b>${n} offres gardées</b>, à écrire en un seul aller-retour.</p><button class="btn small" data-act="go" data-v="lot">Écrire les dossiers</button></div>`:""};
function promptLot(l){return`Tu es mon coach en recherche d'emploi, spécialiste du marketing digital en France. Prépare ${l.length} candidatures différentes. Renseigne-toi sur chaque entreprise, en t'appuyant seulement sur des faits que tu as pu vérifier.

${who()}${maVoix()}
${l.map(a=>`=== DOSSIER ${code(a)} ===
${a.kind==="spontanee"?"Candidature spontanée":"Réponse à une offre"}${a.entreprise?"\nEntreprise : "+a.entreprise:""}
Poste : ${a.poste||(a.kind==="spontanee"?"CRM, e-commerce ou expérience client":"voir l'annonce")}
Diplômes à citer dans la lettre : ${dipl(a).join(" ; ")}
${nonConfirmes(a).length?`Non confirmé dans mon profil, ne me l'attribue pas : ${nonConfirmes(a).join(", ")}\n`:""}${a.mots?"Ce qui me plaît : "+a.mots+"\n":""}${a.notes?"Mes notes : "+a.notes+"\n":""}${(a.annonce||a.presentation||"").slice(0,6000)}`).join("\n\n")}

CONSIGNES
${TRUTH}
${NATUREL}
Chaque lettre doit être vraiment différente : autre ouverture, autres preuves, autre ordre des idées. Reprends les mots importants de chaque annonce quand ils correspondent vraiment à mon parcours.
Relis ensuite chaque dossier comme une relectrice exigeante et corrige. Ne montre que la version corrigée.

Donne les ${l.length} dossiers l'un après l'autre, en entier. Commence chacun par son repère, seul sur sa ligne : ${l.map(a=>`[DOSSIER ${code(a)}]`).join(", ")}. Dans chaque dossier, réponds exactement avec ces rubriques, chaque titre entre crochets, seul sur sa ligne :
${rubriques(l[0])}`}
function vLot(){const p=pretsLot(),tous=aEcrire().filter(a=>!a.example),manque=tous.filter(a=>a.court||(a.kind!=="spontanee"&&(a.annonce||"").length<60)),en=tous.filter(a=>!manque.includes(a)&&enAnglais(a)),rel=aRelire().filter(a=>!a.example);
 const li=(a,b)=>`<li><div class="t"><b>${h(a.entreprise||name(a))}</b><span>${h(a.entreprise?name(a):"")}</span></div>${b}</li>`,o=(a,t)=>`<button class="btn alt small" data-act="open" data-id="${h(a.id)}">${t}</button>`;
 return`<button class="link" data-act="go" data-v="apps">Retour à mes candidatures</button><div class="stack fin"><h1>Plusieurs dossiers d'un coup</h1>${aide(15)}<p class="lead">Jusqu'à ${LOT} CV et lettres en un seul aller-retour avec Gemini, tous différents. Au-delà, les textes deviennent moins bons.</p>
 ${p.length?`<ul class="list">${p.map(a=>li(a,`<span class="tag">Prêt à écrire</span>`)).join("")}</ul><ol class="steps"><li><div class="num" aria-hidden="true">1</div><div class="stack"><h2>Demande à Gemini</h2><p>Dans Gemini, ${PASTE} et envoie. Attends qu'il ait tout fini.</p><div class="row"><button class="btn" data-act="asklot">Copier et ouvrir Gemini</button></div></div></li><li><div class="num" aria-hidden="true">2</div><div class="stack"><h2>Rapporte toute sa réponse</h2><textarea id="lotrep" rows="5" aria-label="Réponse de Gemini"></textarea><div class="row">${coller("lotrep")}<button class="btn" data-act="savelot">Ranger les dossiers</button></div></div></li></ol>`:`<div class="offre stack"><p>${rel.length?"Tout est écrit. Il reste à relire et à envoyer.":"Rien à écrire pour l'instant. Garde quelques offres, puis reviens ici."}</p><div class="row"><button class="btn" data-act="seg" data-s="veille">Voir les offres</button></div></div>`}
 ${rel.length?`<section><h2>À relire et envoyer</h2><ul class="list">${rel.map(a=>li(a,o(a,"Relire"))).join("")}</ul></section>`:""}
 ${manque.length?`<section><h2>Il manque le texte de l'annonce</h2><ul class="list">${manque.map(a=>li(a,o(a,"Compléter"))).join("")}</ul></section>`:""}${en.length?`<section><h2>À écrire une par une, en anglais</h2><ul class="list">${en.map(a=>li(a,o(a,"Ouvrir"))).join("")}</ul></section>`:""}</div>`}
/* Range une réponse de Gemini dans un dossier. */
function ranger(a,r){for(const k of["poste","entreprise"])if(r[k]&&!a[k])a[k]=r[k].split("\n")[0];if(r.presentation)a.presentation=r.presentation;
 a.valid=false;a.alertes=lines(r.alertes).map(x=>x.replace(/^[-•*\d.)\s]+/,"")).filter(x=>x.length>12).slice(0,3);for(const k of["cvRes","cvForm","cvLang"])delete a.sections[k];for(const k of["cvRes","cvForm","cvLang","atouts","cvTitre","cvAccroche","cvComp","cvExp","lettre","mail","relance","entretien","cv"])if(r[k])a.sections[k]=r[k]}

const A4={
 async coller(d){const x=document.getElementById(d.t);try{const t=await navigator.clipboard.readText();if(!t)throw 0;x.value=t;x.dispatchEvent(new Event("input",{bubbles:true}));toast("Collé")}catch(_){x.focus();toast(PASTE[0].toUpperCase()+PASTE.slice(1)+".")}},
 recu(d){nouveau({id:d.id||""});go("reponse")},
 voircourrier(d){const a=get(d.id),c=a.courrier;nouveau({id:a.id,txt:c.txt,k:c.k,at:c.at,type:a.rdv.length?"entretien":"appel"});go("reponse")},
 lirereponse(){if(!rp.txt.trim())return toast("Colle d'abord leur message, ou choisis le type de réponse.");const a=get(rp.id)||trouver(rp.txt);rp.id=a?.id||"";rp.k=classer(rp.txt);rp.at=["echange","test","report"].includes(rp.k)?dateDans(rp.txt):"";rp.lieu=(rp.txt.match(/https?:\/\/[^\s<>)]*(?:meet|zoom|teams|visio|whereby)[^\s<>)]*/i)||[""])[0];rp.type=/final|direction|dernier entretien/i.test(rp.txt)?"final":/téléphon|par tel|appel/i.test(rp.txt)?"appel":"entretien";delete rp.rep;render();$("#suite")?.scrollIntoView();toast(rp.k==="autre"?"Je ne reconnais pas ce message. Choisis ce qui s'en rapproche.":`${RECU[rp.k][0]}${a?", "+(a.entreprise||name(a)):""}. Corrige si ce n'est pas ça.`)},
 typereponse(d){rp.k=d.k;delete rp.rep;if(!rp.type)rp.type=get(rp.id)?.rdv?.length?"entretien":"appel";keep()},
 rpok(d){rp.ok=d.k;delete rp.rep;keep()},
 async copierreponse(){const t=repTxt(get(rp.id));if(/\[[^\]]+\]/.test(t))toast("Complète d'abord la partie entre crochets.");else toast(await copy(t)?"Copié. Colle-le dans ton mail.":"La copie a échoué. Sélectionne le texte et copie-le.")},
 gemreponse:()=>toGemini(promptReponse(get(rp.id))),
 traiter(){const a=get(rp.id);if(!a){toast("Choisis d'abord la candidature.");return $("#rp-id").focus()}const k=rp.k;(a.echanges??=[]).push({le:today(),k,txt:(rp.txt||"").slice(0,3000)});delete a.courrier;if(k!=="accuse")a.replied=true;cur=a.id;const passeA=()=>{if(a.stage==="sent")a.stage="interview"};
  if(k==="echange"||k==="test"){passeA();a.rdv.push({id:"r"+Date.now().toString(36),type:k==="test"?"test":rp.type||"entretien",at:rp.at||"",lieu:rp.lieu,qui:rp.qui});majIv(a);save();go("app");$("#e5").scrollIntoView();fete();return toast(rp.at?"C'est dans ton parcours. On prépare ça ensemble.":"Ajouté. Note la date dès que tu l'as.")}
  if(k==="report"){const r=dernierRdv(a);if(r){r.at=rp.at||"";if(rp.lieu)r.lieu=rp.lieu;if(rp.qui)r.qui=rp.qui}else a.rdv.push({id:"r"+Date.now().toString(36),type:"entretien",at:rp.at||"",lieu:rp.lieu,qui:rp.qui});passeA();majIv(a);save();go("app");$("#e5").scrollIntoView();return toast("Rendez-vous mis à jour")}
  if(k==="offre"){a.stage="offer";save();fresh=a.id;go("app");$("#e6")?.scrollIntoView();fete(60);return toast("Félicitations ! Prends le temps de lire la proposition.")}
  if(k==="refus"){(a.refus??={}).message=rp.txt;a.refus.raison||=/pourvu|annul|gel/i.test(rp.txt)?RAISONS[4]:/expérience/i.test(rp.txt)&&/plus|davantage|manque/i.test(rp.txt)?RAISONS[1]:/autres? (?:candidat|profil)/i.test(rp.txt)?RAISONS[2]:"";a.finChoix="refus";save();return go("fin")}
  if(k==="attente"){a.followed=false;a.followAt=plus(10);save();go("app");return toast("Relance décalée au "+nice(a.followAt)+".")}
  save();go("app");toast({accuse:"C'est noté. La relance reste prévue.",info:"C'est noté. Jasmine te rappellera de relancer.",manque:"C'est noté. Quand vous aurez parlé, touche « J'ai reçu une réponse »."}[k]||"Message gardé dans le dossier")},
 askcourrier(){if(!ouverts().length)return toast("Aucune candidature en attente de réponse.");toGemini(promptCourrier())},
 savecourrier(){const t=$("#courrep").value;if(!t.trim())return toast("Colle d'abord la réponse de Gemini.");const l=lireCourrier(t);if(!l.length)return toast(/R[ÉE]PONSES/i.test(t)?"Aucune nouvelle réponse pour le moment.":"Je ne reconnais pas la réponse. Copie-la en entier, puis recolle-la.");let n=0;const inconnues=[];for(const x of l){if(!x.a){inconnues.push(x.e);continue}if(x.k==="accuse"){x.a.accuse??=x.le||today();continue}if((x.a.echanges||[]).some(y=>y.k===x.k&&(!x.le||y.le>=x.le)))continue;x.a.courrier={k:x.k,at:x.at,txt:x.txt,le:x.le};n++}save();keep();toast((n?`${n} réponse${n>1?"s":""} à traiter.`:"Rien de nouveau à traiter.")+(inconnues.length?` Non reconnues : ${inconnues.slice(0,3).join(", ")}.`:""))},
 asklot(){const l=pretsLot();if(l.length)toGemini(promptLot(l))},
 savelot(){const t=$("#lotrep").value;if(!t.trim())return toast("Colle d'abord la réponse de Gemini.");const m=[...t.matchAll(/^[ \t>#*_]*\\?\[\s*DOSSIER\s+([A-Z0-9]{5})\s*\\?\][ \t*_:]*$/gim)];let n=0;m.forEach((x,i)=>{const a=S.apps.find(y=>y.stage==="prep"&&code(y)===x[1].toUpperCase()),r=parse(t.slice(x.index+x[0].length,m[i+1]?.index));if(a&&r.lettre){ranger(a,r);n++}});if(!n)return toast("Aucun dossier reconnu. Copie toute la réponse de Gemini, puis recolle-la.");save();render();scrollTo(0,0);fete(18);toast(`${n} dossier${n>1?"s":""} à relire.${n<m.length?" Un autre était incomplet : redemande-le à Gemini.":""}`)}
};
/* Champs des nouveaux écrans */
document.addEventListener("input",ev=>{const t=ev.target,d=t.dataset,a=get(cur);if(d.rp){rp[d.rp]=t.value;if(["at","ok"].includes(d.rp)&&rp.rep===undefined&&$("#rp-rep"))$("#rp-rep").value=repTxt(get(rp.id));return}
 if(d.rd){const r=a?.rdv.find(x=>x.id===d.r);if(!r)return;r[d.rd]=t.value;if(d.rd==="at"){majIv(a);const c=$("#cal-"+r.id);if(c){c.hidden=!r.at;if(r.at)c.href=cal(TYPES[r.type]+" "+(a.entreprise||name(a)),r.at)}}}
 else if(d.rf)(a.refus??={})[d.rf]=t.value;else if(d.po)(a.propo??={})[d.po]=t.value;else if(d.av)S.avant[d.av]=t.value;else return;save()});
