"use strict";
/* ---------- Questionnaire ---------- */
const METIERS={
 "CRM et fidélisation":[/\bcrm\b|fid[ée]lis|r[ée]tention|e-?mailing|lifecycle|marketing automation/i,["CRM","Fidélisation"]],
 "E-commerce":[/e-?\s?commerce|e-?shop|marketplace|e-?merch|traf+ic/i,["E-commerce"]],
 "Marketing digital":[/marketing|acquisition|\bdigital/i,["Marketing digital"]],
 "Projets digitaux":[/(chef.{0,8} de projet|project manager).{0,30}(digital|web|crm|marketing|e-?com)/i,["Chef de projet digital"]],
 "Communication et réseaux sociaux":[/communicat|social media|community|contenus?\b|content|r[ée]seaux sociaux/i,["Communication digitale","Community manager"]],
 "Relation et expérience client":[/(exp[ée]rience|relation|service)s?.{0,3}clients?|customer (care|service|experience|success)/i,["Relation client","Expérience client"]],
 "Influence et partenariats":[/influence|partenaria|partnership/i,["Influence marketing","Partenariats"]],
 "Commerce international":[/international|export|\badv\b|administration des ventes/i,["Assistante commerciale export"]],
 "Vente et conseil":[/\bvente|conseill[eè]r/i,["Conseillère de vente"]]};
const SECTEURS={"Beauté et cosmétique":"beaute","Food":"food","Mode et luxe":"mode","Digital et services":"digital","Voyage et culture":"","Associations":"","Peu m'importe":"*"};
const REFUS={"Prospecter au téléphone":/prospection|cold call|phoning|d[ée]marchage/i,"Encadrer une équipe":/management d.{0,12}[ée]quipe|encadre|manager une [ée]quipe|people management/i,"Travailler le week-end":/week-?end|samedi|dimanche/i,"Beaucoup me déplacer":/d[ée]placements? (fr[ée]quent|r[ée]gulier)|frequent travel/i,"Parler anglais toute la journée":/fluent english|anglais (courant|bilingue) (exig|obligatoire|indispensable)/i,"Une très grande entreprise":null,"Une toute petite équipe":null};
const QZ=[
 {c:"Ton cap",k:"metiers",t:"Quels métiers te font vraiment envie ?",a:"Choisis-en autant que tu veux. La recherche s'adaptera.",m:1,o:Object.keys(METIERS)},
 {c:"Ton cap",k:"secteurs",t:"Dans quels univers aimerais-tu travailler ?",m:1,o:Object.keys(SECTEURS)},
 {c:"Ton cap",k:"journee",t:"À quoi ressemble une bonne journée de travail pour toi ?",a:"Ce que tu fais, avec qui, dans quelle ambiance.",txt:1},
 {c:"Tes conditions",k:"zone",t:"Où pourrais-tu travailler ?",m:1,o:["Toute la France","Île-de-France","Nîmes ou Montpellier","À distance"],a:"Tu peux nommer une autre ville juste en dessous."},
 {c:"Tes conditions",k:"contrat",t:"Quels contrats acceptes-tu ?",o:["CDI seulement","CDI, ou CDD de six mois et plus","J'étudie tout"]},
 {c:"Tes conditions",k:"salaire",t:"En dessous de quel salaire refuserais-tu ?",a:"En brut par an. Tu peux aussi écrire ton dernier salaire, ou « je ne sais pas ».",txt:1,court:1,prive:1},
 {c:"Tes conditions",k:"teletravail",t:"Et le télétravail ?",o:["Indispensable","Un ou deux jours, ce serait bien","Je préfère être sur place","Peu m'importe"]},
 {c:"Tes conditions",k:"debut",t:"Quand peux-tu commencer ?",o:["Tout de suite","Courant janvier","Dans un mois ou plus"]},
 {c:"Tes conditions",k:"refus",t:"Qu'aimerais-tu éviter ?",a:"Je te préviendrai quand une annonce en parle.",m:1,o:Object.keys(REFUS)},
 {c:"Ton parcours",k:"fierte",t:"Raconte un moment où tu as été fière de toi au travail.",a:"Même un petit moment. Ce sont ces histoires qui rendent une lettre vivante.",txt:1},
 {c:"Ton parcours",k:"client",t:"Te souviens-tu d'un client difficile que tu as su apaiser ?",a:"La situation, ce que tu as fait, comment ça s'est fini.",txt:1},
 {c:"Ton parcours",k:"compliment",t:"Que disent de toi les gens avec qui tu as travaillé ?",txt:1},
 {c:"Ta recherche",k:"bloque",t:"Qu'est-ce qui te pèse le plus en ce moment ?",m:1,prive:1,o:["Trouver de bonnes offres","Écrire les lettres","Adapter le CV","Ne pas avoir de réponse","Me sentir à la hauteur","Les entretiens","Garder le rythme"]},
 {c:"Ta recherche",k:"retours",t:"Ces deux derniers mois, où t'es-tu arrêtée le plus souvent ?",a:"Ça montre à quel endroit agir en premier.",prive:1,o:["Pas de réponse","Un refus après ma candidature","Un refus après un premier entretien","Un refus à la dernière étape","Je n'ai pas beaucoup postulé"]},
 {c:"Ta recherche",k:"rythme",t:"Quel rythme te semble tenable ?",o:["Une candidature par jour","Deux ou trois par jour","Quelques-unes par semaine"]},
 {c:"Ta recherche",k:"entretien",t:"En entretien, qu'est-ce qui est le plus difficile ?",m:1,o:["Me présenter","Parler de mes réussites","Expliquer les pauses et les changements","Parler salaire","Le trac","Rien de tout ça"]},
 {c:"Pour bien t'accompagner",k:"ton",t:"Comment préfères-tu qu'on te parle ?",o:["Droit au but","Avec douceur","Avec un peu d'humour"]},
 {c:"Pour bien t'accompagner",k:"libre",t:"Y a-t-il autre chose que ton équipe devrait savoir ?",txt:1,prive:1}
];
function majQuestions(){for(let i=QZ.length;i--;)if(QZ[i].perso)QZ.splice(i,1);const l=(Array.isArray(S.perso)?S.perso:[]).filter(x=>x&&/^\w+$/.test(x.k)&&typeof x.t==="string"&&(x.txt||Array.isArray(x.o)));QZ.splice(QZ.findIndex(x=>x.k==="fierte"),0,...l.map(x=>({...x,c:"Ton parcours",perso:1})))}
const isPriv=q=>S.prive[q.k]??!!q.prive;
const rep=q=>{const r=S.qa[q.k];return r?[(r.c||[]).join(", "),r.n].filter(Boolean).join(". "):""};
const choix=k=>S.qa[k]?.c||[];
const nbRep=()=>QZ.filter(rep).length;
function vQuiz(){if(S.qi>=QZ.length)return vBilan();if(S.qi<0)return`<div class="quiz stack"><h1>Faisons connaissance</h1><p class="lead">Une vingtaine de questions pour chercher à ta façon, écrire avec tes mots et t'éviter les offres qui ne te vont pas.</p><ul class="promesse"><li>Tu peux passer une question ou t'arrêter quand tu veux.</li><li>Tes réponses s'enregistrent toutes seules, sur cet appareil.</li><li>À la fin, tu choisis ce que tu partages.</li></ul><div class="row"><button class="btn" data-act="qnext">Commencer</button><button class="link" data-act="go" data-v="today">Plus tard</button></div></div>`;
 const q=QZ[S.qi],r=S.qa[q.k]||{},ch=[...new Set(QZ.map(x=>x.c))],ci=ch.indexOf(q.c),dans=QZ.filter(x=>x.c===q.c);
 return`<div class="quiz"><div class="chap" aria-label="Partie ${ci+1} sur ${ch.length}">${ch.map((c,i)=>{const l=QZ.filter(x=>x.c===c),f=i<ci?1:i>ci?0:(dans.indexOf(q))/l.length;return`<span class="${i===ci?"on":""}"><i><b style="width:${f*100}%"></b></i>${c}</span>`}).join("")}</div>
 <h1 id="qt">${h(q.t)}</h1>${q.a?`<p class="lead">${h(q.a)}</p>`:""}
 ${q.txt?`<textarea id="qn" data-q="${q.k}" aria-labelledby="qt" rows="${q.court?2:6}">${h(r.n)}</textarea>`:`<div class="opts" role="group" aria-labelledby="qt">${q.o.map(o=>`<button class="opt ${q.m?"multi":""}" data-act="qopt" data-o="${h(o)}" aria-pressed="${(r.c||[]).includes(o)}"><i aria-hidden="true"></i>${h(o)}</button>`).join("")}</div><label for="qn" class="hint" style="margin-top:20px">Une précision ? <span>Facultatif</span></label><input type="text" id="qn" data-q="${q.k}" value="${h(r.n)}">`}
 <div class="row qnav"><button class="btn alt" data-act="qprev">Retour</button><button class="btn" data-act="qnext">${rep(q)?"Continuer":"Passer"}</button><button class="link" data-act="go" data-v="today">Finir plus tard</button></div></div>`}
function vBilan(){const l=QZ.filter(rep);return`<div class="stack"><h1>${l.length?"Merci, on se connaît mieux":"Tu n'as pas encore répondu"}</h1><p class="lead">${l.length?"Tes recherches et tes lettres tiennent maintenant compte de tes réponses. Tu peux les changer à tout moment.":"Quelques réponses suffisent pour affiner la recherche."}</p><div class="row">${l.length?`<button class="btn" data-act="go" data-v="today">Voir ma sélection</button>`:""}<button class="btn alt" data-act="qrestart">${l.length?"Revoir les questions":"Commencer"}</button></div>
 ${l.length?`<p class="muted wide">Seules les réponses marquées « Partagée » vont dans les demandes que tu colles dans Gemini. Touche l'étiquette pour changer d'avis.</p><ul class="list">${l.map(q=>`<li><div class="t"><span>${h(q.t)}</span><b class="pre">${h(rep(q))}</b></div><div class="row"><button class="tag ${isPriv(q)?"":"sent"}" data-act="qpriv" data-k="${q.k}" aria-pressed="${!isPriv(q)}">${isPriv(q)?"Juste pour moi":"Partagée"}</button><button class="link" data-act="qedit" data-k="${q.k}">Modifier</button></div></li>`).join("")}</ul>
 <section class="qui-box stack sec" id="preuves"><h2>Trouver tes plus belles preuves</h2><p>Gemini te pose quelques questions, une par une, pour faire ressortir des réussites concrètes. Elles serviront dans tes lettres et en entretien.</p><div class="row"><button class="btn" data-act="askproof">Copier et ouvrir Gemini</button></div><div><label for="prf">Colle ici son résumé final</label><textarea id="prf" rows="3"></textarea></div><button class="btn alt" data-act="saveproof">Ajouter à mon profil</button></section>`:""}</div>`}
const promptProof=()=>`Tu es une coach bienveillante. Aide-moi à retrouver des réussites concrètes de mon parcours, pour mes lettres et mes entretiens.

${who()}

Pose-moi UNE question à la fois, simple et précise, sur une expérience à la fois : la situation, ce que j'ai fait, ce que ça a changé. Rebondis sur mes réponses. Ne me suggère jamais de chiffre et n'embellis rien. Après 8 questions au maximum, écris un résumé, avec ce titre seul sur sa ligne :
[PREUVES]
une réussite par ligne, commençant par un tiret : la situation, mon action, le résultat, uniquement avec ce que je t'ai dit.`;
function appliquer(){const m=choix("metiers");if(m.length)S.queries=[...new Set(m.flatMap(x=>METIERS[x]?.[1]||[]))];q=S.queries[0];const z=choix("zone");if(z.length)S.zone=z.length>1||/Toute|distance/.test(z[0])?"fr":/Nîmes/.test(z[0])?"sud":"idf";const r=choix("rythme")[0];if(r)S.goal=/Une/.test(r)?5:/Deux/.test(r)?12:3}

/* ---------- Compatibilité d'une offre ---------- */
function fitOffer(o){const T=o.titre,X=T+"\n"+(o.texte||""),oui=[],att=[];let n=0;
 const m=choix("metiers").length?choix("metiers"):["CRM et fidélisation","E-commerce","Marketing digital","Projets digitaux","Relation et expérience client"];
 const mt=m.filter(k=>METIERS[k]?.[0].test(T));if(mt.length){n+=3+Math.min(2,mt.length);oui.push(mt.includes("CRM et fidélisation")?"CRM et fidélisation":mt[0])}else if(m.some(k=>METIERS[k]?.[0].test(o.texte||"")))n+=1;
 const s=choix("secteurs"),ss=(s.length?s:["Beauté et cosmétique","Food"]).map(k=>SECTEURS[k]);if(ss.includes(o.secteur)){n+=2;oui.push("secteur "+SECT[o.secteur].toLowerCase())}
 const tl=found(X).filter(t=>S.tools.includes(t));if(tl.length){n+=Math.min(2,tl.length);oui.push(tl.slice(0,3).join(", "))}
 const ct=choix("contrat")[0]||"CDI seulement";if(o.contrat==="CDI"){n+=1;oui.push("CDI")}else if(o.contrat==="CDD"){if(ct==="CDI seulement"){n-=4;att.push("c'est un CDD")}else att.push("CDD, vérifie la durée")}
 const y=[...X.matchAll(/(\d+)\s*(?:\+|à|-|to)?\s*(?:\d+)?\s*(?:ans|ann[ée]es|years)[^.\n]{0,40}(?:exp[ée]rience|experience)|(?:exp[ée]rience|experience)[^.\n]{0,50}?(\d+)\s*(?:\+\s*)?(?:ans|ann[ée]es|years)/gi)].map(x=>+(x[1]||x[2])).filter(x=>x<16);const mx=y.length?Math.max(...y):0;if(mx>=5){n-=3;att.push(`${mx} ans d'expérience demandés`)}else if(o.confirme){n-=1;att.push("poste confirmé")}
 for(const k of choix("refus"))if(REFUS[k]?.test(X)){n-=2;att.push("parle de : "+k.toLowerCase())}
 if(o.secteur!=="food"&&/\bfluent\b|you will/i.test(X)&&!/\b(vous|nous)\b/i.test(X))att.push("annonce en anglais");
 return{n,niveau:n>=7?2:n>=4?1:0,oui,att}}
const NIV=["À étudier","Proche de toi","Très proche de toi"];
const trie=()=>feed().map(o=>({o,f:fitOffer(o)})).sort((a,b)=>b.f.n-a.f.n||b.o.date.localeCompare(a.o.date));
const selection=()=>trie().filter(x=>x.f.niveau>0).slice(0,3);
const pourquoi=f=>`${f.oui.length?`<p class="oui">${h(f.oui.join(", "))}</p>`:""}${f.att.length?`<p class="att">À savoir : ${h(f.att.join(", "))}</p>`:""}`;

/* ---------- Équipe ---------- */
const FACE=(c,d)=>`<svg class="face" viewBox="-26 -26 52 52" aria-hidden="true"><circle r="26" fill="${c}"/>${d}</svg>`;
const ICO={pivoine:FACE("#c8102e",'<g fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round"><circle cx="-3" cy="-3" r="9"/><path d="M4 4l8 8"/></g>'),capucine:FACE("#6f0a1c",'<path d="M-11 11l3-9L7-13l6 6L-2 8z" fill="none" stroke="#fff" stroke-width="3.2" stroke-linejoin="round"/>'),verveine:FACE("#2c6a4f",'<path d="M-11 0l7 8L12-9" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>'),mimosa:FACE("#8a5a00",'<path d="M-12-10h24v16H-1l-7 7v-7h-4z" fill="none" stroke="#fff" stroke-width="3.2" stroke-linejoin="round"/>'),toi:FACE("#ffb9c4",'<g transform="scale(.62)">'+[0,72,144,216,288].map(r=>`<path d="M0 0C-7-7-6-19 0-23C6-19 7-7 0 0Z" fill="#fff" transform="rotate(${r})"/>`).join("")+'<circle r="4.5" fill="#f5bd4f"/></g>')};
const aRelire=()=>S.apps.filter(a=>a.stage==="prep"&&a.sections.lettre&&!a.valid),aEcrire=()=>S.apps.filter(a=>a.stage==="prep"&&!a.sections.lettre),alertes=a=>checks([a.sections.lettre,a.sections.cvAccroche,a.sections.cvComp,a.sections.cvExp].join("\n"),a);
function vTeam(){const t=trie(),pr=t.filter(x=>x.f.niveau).length,al=aRelire().reduce((n,a)=>n+alertes(a).length+(a.alertes?.length||0),0),iv=S.apps.filter(a=>a.stage==="interview").length;
 const M=(k,n,r,quoi,ou,etat,btn)=>`<li class="member">${ICO[k]}<div><h2>${n}</h2><p class="role-e">${r}</p><p>${quoi}</p>${ou?`<p class="ou-e">${ou}</p>`:""}<p class="etat">${etat}</p>${btn?`<div class="row">${btn}</div>`:""}</div></li>`;
 return`<h1>Ton équipe</h1><p class="lead">Quatre rôles pour quatre tâches. Ce sont des programmes, pas de vraies personnes, et rien ne part sans toi.</p>
 <ol class="chemin"><li><b>Jasmine cherche</b><span>Les offres arrivent toutes seules.</span></li><li><b>Tu gardes une offre</b><span>Jasmine écrit la demande pour Gemini.</span></li><li><b>Gemini rédige</b><span>Tu colles la demande, puis tu rapportes sa réponse.</span></li><li><b>Tu valides</b><span>Tu relis, tu corriges et tu envoies.</span></li></ol>
 <ol class="team">
 ${M("pivoine","Pivoine","Elle cherche","Elle relit les sites carrières quand tu ouvres Jasmine, et place en premier les offres qui te ressemblent.","Travaille seule, dans Jasmine.",`${t.length} offres dans ta zone, ${pr} proches de toi.`,`<button class="btn small" data-act="seg" data-s="veille">Voir les offres</button>`)}
 ${M("capucine","Capucine","Elle écrit","Elle adapte ton CV et ta lettre à l'offre, et choisit la présentation du CV.","Travaille dans Gemini, avec toi.",aEcrire().length?`${aEcrire().length} candidature${aEcrire().length>1?"s":""} à écrire.`:"Rien en attente.",aEcrire()[0]?`<button class="btn small" data-act="open" data-id="${h(aEcrire()[0].id)}">Écrire avec elle</button>`:"")}
 ${M("verveine","Verveine","Elle vérifie","Elle compare chaque texte à ton vrai parcours et signale ce qui semble inventé ou incomplet.","Relit dans Gemini, puis une seconde fois dans Jasmine.",al?`${al} conseil${al>1?"s":""} à lire.`:"Rien à signaler.",aRelire()[0]?`<button class="btn small" data-act="open" data-id="${h(aRelire()[0].id)}">Relire</button>`:"")}
 ${M("mimosa","Mimosa","Elle t'entraîne","Elle joue la recruteuse et t'aide à raconter tes réussites.","Travaille dans Gemini, à la voix si tu veux.",iv?`${iv} entretien${iv>1?"s":""} à préparer.`:"Prête quand tu veux.",`<button class="btn small" data-act="go" data-v="prep">M'entraîner</button>`)}
 ${M("toi",h(S.profile.prenom||"Toi"),"Tu décides","Tu gardes ou tu écartes une offre, tu corriges les textes, et c'est toi qui envoies.","",aRelire().length?`${aRelire().length} dossier${aRelire().length>1?"s":""} attend${aRelire().length>1?"ent":""} ton accord.`:"Rien n'attend ton accord.","")}
 </ol>`}
function recevoir(d){let n=0;for(const x of d.dossiers){if(!x||typeof x!=="object"||!x.sections)continue;if(S.apps.some(a=>(x.offre&&a.offre===x.offre)||(x.lien&&a.lien===x.lien)))continue;const s={};for(const k of Object.values(TAGS))if(typeof x.sections[k]==="string")s[k]=x.sections[k];const t=k=>typeof x[k]==="string"?x[k]:"";add({poste:t("poste"),entreprise:t("entreprise"),lien:url(t("lien")),annonce:t("annonce"),offre:t("offre"),presentation:t("presentation"),source:"Site carrières",sections:s,alertes:(Array.isArray(x.alertes)?x.alertes:[]).filter(y=>typeof y==="string"),parEquipe:true});n++}return n}

/* ---------- Premiers pas ---------- */
function pas(){return[["Vérifier mon profil",S.vu.profil,"profile",S.profile.experiences?"Ton CV est déjà rempli. Un coup d'œil suffit.":"Gemini lit ton CV et le remplit avec toi."],["Répondre au questionnaire",S.qfini,"quiz",S.qi>0?`${nbRep()} réponses enregistrées. Tu peux reprendre où tu en étais.`:"Une vingtaine de questions, à ton rythme."],["Choisir ma première offre",S.apps.some(a=>!a.example),"offers","Garde celle qui te fait envie, Jasmine te guide pour la suite."]]}
function vPas(){const p=pas(),n=p.findIndex(x=>!x[1]);if(n<0)return"";return`<section class="pas"><h2>Tes premiers pas</h2><ol>${p.map((x,i)=>`<li class="${x[1]?"ok":i===n?"now":""}"><i aria-hidden="true">${x[1]?"✓":i+1}</i><div><b>${x[0]}</b>${i===n?`<p>${x[3]}</p><button class="btn small" data-act="go" data-v="${x[2]}">${x[2]==="quiz"&&S.qi>0?"Reprendre":"C'est parti"}</button>`:""}</div></li>`).join("")}</ol></section>`}
const A2={
 qopt(d){const x=QZ[S.qi],r=S.qa[x.k]??={c:[],n:""};r.c??=[];const i=r.c.indexOf(d.o);if(x.m)i<0?r.c.push(d.o):r.c.splice(i,1);else r.c=i<0?[d.o]:[];save();document.querySelectorAll(".opt").forEach(b=>b.setAttribute("aria-pressed",r.c.includes(b.dataset.o)));$(".qnav .btn:not(.alt)").textContent=rep(x)?"Continuer":"Passer"},
 qnext(){let fin=false;S.qi++;if(S.qi>=QZ.length){S.qfini=nbRep()>0;appliquer();fin=S.qfini}save();go("quiz");if(fin)fete()},
 qprev(){S.qi=Math.max(-1,S.qi-1);save();go("quiz")},
 qrestart(){S.qi=0;save();go("quiz")},qedit(d){S.qi=QZ.findIndex(x=>x.k===d.k);save();go("quiz")},
 qpriv(d){const x=QZ.find(y=>y.k===d.k);S.prive[d.k]=!isPriv(x);save();keep()},
 askproof:()=>toGemini(promptProof()),
 saveproof(){const t=$("#prf").value.trim(),r=parse(t).preuves||(t.length>40&&t.length<4000?clean(t):"");if(!r)return toast("Colle d'abord le résumé de Gemini.");S.profile.preuves=[S.profile.preuves,r].filter(Boolean).join("\n");save();keep();toast("Ajouté à tes réussites")},
 valid(){const a=get(cur);a.valid=true;save();keep();$("#e3").scrollIntoView();fete(14);toast("Parfait. Il ne reste qu'à envoyer.")},
 unphoto(){S.profile.photo="";save();keep()},photo:()=>$("#photo").click()
};

/* ---------- Modèles de CV ---------- */
const MODELES={
 sobre:["Sobre","Noir sur blanc, sans photo. Le plus sûr quand un logiciel trie les candidatures."],
 elegant:["Élégant","Titres fins et couleur, avec ta photo si tu en as mis une. Pour la beauté, la mode et la food."],
 moderne:["Moderne","Tes résultats en premier, titres francs. Pour le digital et les agences."]};
const enAnglais=a=>{const t=" "+(a.annonce||"").toLowerCase()+" ",n=r=>(t.match(r)||[]).length;return n(/\b(the|and|you|with|our)\b/g)>2*n(/\b(le|la|les|et|vous|des)\b/g)+8};
const PORTAIL=/smartrecruiters|workday|successfactors|taleo|icims|oraclecloud|avature|talentsoft|cegid|digitalrecruiters|hellowork|indeed|linkedin|apec\.fr|francetravail/i;
function conseilCV(a){const f=firm(a.entreprise),x=[a.presentation,a.annonce].join(" "),sec=f?.secteur||(/cosm[ée]ti|beaut[ée]|maquillage|parfum|mode\b|luxe|joaill|g[âa]teau|p[âa]tiss|gastronom/i.test(x)?"beaute":/start-?up|saas|logiciel|agence|application|plateforme/i.test(x)?"digital":"");
 if(enAnglais(a))return["sobre","L'annonce est en anglais : la présentation sobre, sans photo, est la plus attendue."];
 if(PORTAIL.test(a.lien||""))return["sobre","Tu postules par un site ou un formulaire. Un logiciel peut lire ton CV avant une personne, la version sobre est la plus sûre."];
 if(["beaute","mode","food"].includes(sec))return["elegant","Dans cet univers, une présentation soignée compte. Elle reste facile à lire par un logiciel."];
 if(sec==="digital")return["moderne","Dans le digital, les résultats chiffrés passent en premier."];
 return["sobre","On connaît mal l'entreprise : la version sobre convient partout."]}
const modele=a=>MODELES[a.modele]?a.modele:conseilCV(a)[0];

/* ---------- Offres trouvées avec Gemini ---------- */
const FORMAT=`Donne le résultat ainsi, une offre par ligne, sans rien ajouter avant ni après :
[OFFRES]
Intitulé | Entreprise | Ville | Contrat | Date de publication (AAAA-MM-JJ) | Lien direct vers l'annonce | Ce que demande le poste, en une phrase
Écris « ? » quand une information manque. N'invente jamais une offre ni un lien. S'il n'y a rien, laisse la rubrique vide.`;
const metiersTxt=()=>S.queries.join(", ");
const promptAlertes=()=>`@Gmail Cherche dans ma boîte mail les alertes emploi reçues depuis hier (HelloWork, Indeed, LinkedIn, Apec, France Travail, Welcome to the Jungle et autres sites d'emploi). Relève chaque offre qui correspond à l'un de ces métiers : ${metiersTxt()}. Lieu : ${zoneTxt()}. Je cherche ${choix("contrat")[0]||"un CDI"}. Écarte les stages et les alternances. Lis seulement ces messages d'alerte.

${FORMAT}`;
const promptWeb=()=>`Cherche sur le web des offres d'emploi publiées en France ces derniers jours, encore ouvertes, pour ces métiers : ${metiersTxt()}. Lieu : ${zoneTxt()}. Je cherche ${choix("contrat")[0]||"un CDI"}. Univers préférés : ${choix("secteurs").join(", ")||"beauté, food, digital"}. Regarde surtout les sites carrières des entreprises. Écarte les stages, les alternances et les offres expirées. Donne au plus 12 offres dont tu as vraiment vu la page.

${FORMAT}`;
function lireOffres(t){const i=t.search(/\\?\[\s*OFFRES\s*\\?\]/i),o=[];for(const l of (i<0?t:t.slice(i)).split("\n")){const c=l.replace(/^[\s|*•-]+|[\s|]+$/g,"").split("|").map(x=>x.trim().replace(/^\*+|\*+$/g,""));if(c.length<5||/^intitul|^:?-{2}/i.test(c[0])||!c[0])continue;const v=x=>!x||x==="?"?"":x,li=((c[5]||"").match(/https?:\/\/[^\s)\]>]+/)||[""])[0],dt=/^\d{4}-\d\d-\d\d$/.test(c[4])&&!isNaN(new Date(c[4]))?c[4]+"T08:00:00Z":new Date().toISOString();
 o.push({id:"g:"+(li||c[0]+c[1]).slice(0,180),titre:c[0].slice(0,160),entreprise:v(c[1]).slice(0,90)||"Entreprise à vérifier",secteur:firm(c[1])?.secteur||"",lieu:v(c[2]).slice(0,60),idf:/paris|île-de|ile-de/i.test(c[2]),date:dt,lien:url(li),contrat:/CDI/i.test(c[3])?"CDI":/CDD/i.test(c[3])?"CDD":"",confirme:false,texte:v(c.slice(6).join(" ")).slice(0,600),gemini:true})}return o}
function vGemini(){const n=S.trouvees.length;return`<div class="stack"><p class="muted wide">Certains sites, comme HelloWork, Indeed ou LinkedIn, n'autorisent pas Jasmine à lire leurs offres. Leurs alertes, elles, arrivent dans ta boîte mail, et Gemini peut les lire pour toi.</p>
 <ol class="steps"><li><div class="num" aria-hidden="true">1</div><div class="stack"><h2>Crée tes alertes, une seule fois</h2><p>Ouvre chaque site, touche « Créer une alerte », puis choisis l'envoi quotidien ou immédiat.</p><div class="chips">${SITES.filter(s=>s[3]).map(s=>`<a class="btn alt small" href="${h(s[2](q))}" target="_blank" rel="noopener">${s[3]}</a>`).join("")}</div></div></li>
 <li><div class="num" aria-hidden="true">2</div><div class="stack"><h2>Demande à Gemini de les rassembler</h2><div class="row"><button class="btn" data-act="askalertes">Lire mes alertes</button><button class="btn alt" data-act="askweb">Chercher sur le web</button></div><p class="muted">Pour les alertes, Gemini demande la première fois l'accès à Gmail. C'est à toi de choisir si tu l'acceptes.</p></div></li>
 <li><div class="num" aria-hidden="true">3</div><div class="stack"><h2>Rapporte sa réponse</h2><div><label for="offrep">Réponse de Gemini</label><textarea id="offrep" rows="5"></textarea></div><div class="row"><button class="btn" data-act="saveoffres">Ajouter ces offres</button>${n?`<button class="link" data-act="videoffres">Effacer les ${n} offres ajoutées</button>`:""}</div></div></li></ol>
 ${TOUCH?"":`<details><summary>Le bouton « Garder dans Jasmine » pour ton ordinateur</summary><div class="stack"><p>Fais glisser ce bouton dans la barre de favoris de Chrome (Ctrl + Maj + B pour l'afficher). Ensuite, quand tu lis une annonce, clique dessus : l'offre s'ouvre dans Jasmine, déjà copiée.</p><p><a class="btn gold" href="${h(MARQUE())}" data-act="marque">Garder dans Jasmine</a></p></div></details>`}</div>`}
const MARQUE=()=>`javascript:(()=>{let t='',p='',e='';const w=o=>{if(!o||typeof o!='object')return;if(Array.isArray(o))return o.forEach(w);if(o['@type']=='JobPosting'){const d=document.createElement('div');d.innerHTML=new DOMParser().parseFromString(o.description||'','text/html').body.innerHTML.replace(/<(br|\\/p|\\/li|\\/h\\d)[^>]*>/g,'\\n$&');t=d.textContent;p=o.title||'';e=(o.hiringOrganization||{}).name||''}else w(o['@graph'])};document.querySelectorAll('script[type="application/ld+json"]').forEach(s=>{try{w(JSON.parse(s.textContent))}catch(_){}});const s=String(getSelection());if(s.length>200||!t)t=s.length>200?s:(document.querySelector('main')||document.body).innerText;window.open(${JSON.stringify(location.origin+location.pathname)}+'#offre='+encodeURIComponent(JSON.stringify({t:t.slice(0,9000),p,e,l:location.href})),'_blank')})()`.replace(/%/g,"%25");
function depuisLien(){if(!location.hash.startsWith("#offre="))return false;try{const d=JSON.parse(decodeURIComponent(location.hash.slice(7)));history.replaceState(null,"",location.pathname);const s=(x,n)=>typeof x==="string"?x.trim().slice(0,n):"",t=s(d.t,9000),l=url(s(d.l,1500));if(t.length<60)return false;const a=S.apps.find(x=>l&&x.lien===l)||add({annonce:t,poste:s(d.p,160),entreprise:s(d.e,90),lien:l,source:guess(l,t)});view="app";cur=a.id;return true}catch(_){history.replaceState(null,"",location.pathname);return false}}
Object.assign(A2,{askalertes:()=>toGemini(promptAlertes()),askweb:()=>toGemini(promptWeb()),
 saveoffres(){const t=$("#offrep").value;if(!t.trim())return toast("Colle d'abord la réponse de Gemini.");const l=lireOffres(t),deja=new Set([...S.trouvees,...D.offres].map(o=>o.lien||o.id)),n=l.filter(o=>!deja.has(o.lien||o.id));if(!l.length)return toast("Aucune offre reconnue. Copie toute la réponse de Gemini, puis recolle-la.");S.trouvees=[...n,...S.trouvees].slice(0,150);save();seg="veille";age="all";sect="";go("offers");toast(n.length?`${n.length} offre${n.length>1?"s":""} ajoutée${n.length>1?"s":""}`:"Tu avais déjà ces offres.")},
 videoffres(){S.hidden.push(...S.trouvees.map(o=>o.id));S.trouvees=[];save();keep()},
 marque(){toast("Fais-le glisser vers ta barre de favoris.")},
 modele(d){const a=get(cur);a.modele=d.m;save();keep()},
 ville(){const v=$("#ville").value.trim();if(!v)return $("#ville").focus();S.ville=v.slice(0,50);S.zone="ville";save();keep()}});
