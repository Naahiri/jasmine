"use strict";
/* Le parcours après l'écriture : envoi, relances, entretiens successifs, refus, proposition, et la voix de la personne. */

/* ---------- Dates ---------- */
const apres=(d,n)=>{const x=new Date(d.slice(0,10)+"T12:00");x.setDate(x.getDate()+n);return iso(x)};
const maintenant=()=>{const d=new Date(),p=n=>String(n).padStart(2,"0");return`${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`};
const signe=()=>[S.profile.prenom,S.profile.nom].filter(Boolean).join(" ");
const duPoste=a=>a.poste?`le poste de ${a.poste}`:"ce poste",chez=a=>a.entreprise?" chez "+a.entreprise:"";

/* ---------- Entretiens ---------- */
const TYPES={appel:"Appel ou premier échange",entretien:"Entretien",test:"Test ou étude de cas",final:"Entretien final"};
const CONSEIL={appel:"Souvent court. Garde l'annonce et ton CV sous les yeux, et prépare une présentation d'une minute.",entretien:"Prépare trois exemples concrets de ton parcours et trois questions à poser.",test:"Demande le temps prévu et le format attendu. Explique tes choix, même si tout n'est pas fini.",final:"On y parle souvent de motivation, d'équipe et de salaire. Relis ce que tu as noté aux étapes d'avant."};
const passe=r=>!!r.at&&r.at<maintenant();
function majIv(a){const l=(a.rdv||[]).map(r=>r.at).filter(Boolean).sort(),n=maintenant();a.interviewAt=l.find(x=>x>=n)||l.at(-1)||""}
function normal(a){if(!Array.isArray(a.rdv))a.rdv=a.interviewAt?[{id:"r0",type:"entretien",at:a.interviewAt}]:[];
 if(a.stage==="closed"&&!a.fin){a.fin=a.replied?"refus":"classee"}return a}
const dernierRdv=a=>[...(a.rdv||[])].sort((x,y)=>(x.at||"9").localeCompare(y.at||"9")).at(-1);
const texteMerci=(a,r)=>r.merci??`Bonjour${r.qui?" "+r.qui:""},\n\nMerci pour notre échange${r.at?" de "+nice(r.at.slice(0,10)):""}. Il m'a donné une idée plus précise du poste et de l'équipe, et mon envie de vous rejoindre est toujours là.\n\nJe reste disponible si vous avez besoin d'une information de plus.\n\nBien cordialement,\n${signe()}`;
const texteSuite=(a,r)=>`Bonjour${r.qui?" "+r.qui:""},\n\nJe reviens vers vous après notre échange${r.at?" de "+nice(r.at.slice(0,10)):""} au sujet du poste${a.poste?" de "+a.poste:""}. Savez-vous quand vous pensez prendre votre décision ? Je suis toujours très intéressée.\n\nBien cordialement,\n${signe()}`;
function rdvHtml(a,r,i,ouvert){const c=(k,l,ph="",t="text")=>`<div><label for="${k}-${r.id}">${l}</label><input type="${t}" id="${k}-${r.id}" data-r="${r.id}" data-rd="${k}" value="${h(r[k])}" placeholder="${ph}"></div>`,z=(k,l,n,v=r[k],aide="")=>`<div><label for="${k}-${r.id}">${l} ${aide?`<span class="hint">${aide}</span>`:""}</label><textarea id="${k}-${r.id}" data-r="${r.id}" data-rd="${k}" rows="${n}">${h(v)}</textarea></div>`,fini=passe(r);
 return`<details class="rdv" id="rdv-${r.id}" ${ouvert?"open":""}><summary>${i+1}. ${TYPES[r.type]||TYPES.entretien}${r.at?`, ${nice(r.at)}`:""}</summary><div class="stack">
 <div class="grid2"><div><label for="type-${r.id}">Étape</label><select id="type-${r.id}" data-r="${r.id}" data-rd="type">${Object.entries(TYPES).map(([k,v])=>`<option value="${k}" ${k===r.type?"selected":""}>${v}</option>`).join("")}</select></div>${c("at","Date et heure","","datetime-local")}${c("lieu","Adresse ou lien visio")}${c("qui","Avec qui ?","Nom et rôle")}</div>
 <p class="muted">${CONSEIL[r.type]||CONSEIL.entretien}</p>
 <div class="row"><button class="btn" data-act="sim" data-r="${r.id}">${r.type==="test"?"Préparer le test avec Gemini":"M'entraîner avec Sevan"}</button><button class="btn alt" data-act="brief">Fiche sur l'entreprise</button><a class="btn alt" id="cal-${r.id}" target="_blank" rel="noopener" ${r.at?`href="${h(cal(TYPES[r.type]+" "+(a.entreprise||name(a)),r.at))}"`:"hidden"}>Ajouter à Google Agenda</a></div>
 ${z("prep","Ce que je veux retenir",4,r.prep,"Colle ici la fiche ou le bilan de Gemini")}
 ${fini?`<div class="qui-box stack"><h3>Comment ça s'est passé ?</h3>${z("bilan","Mon bilan",4,r.bilan,"Ce qui a bien marché, la question difficile, ce qu'on t'a dit de la suite")}${z("merci","Message de remerciement",7,texteMerci(a,r))}<p class="hint">${OU}</p><div class="row"><button class="btn alt" data-act="copiermerci" data-r="${r.id}">Copier le remerciement</button>${r.remercie?`<span class="oui">Remerciement envoyé</span>`:`<button class="btn" data-act="remercie" data-r="${r.id}">C'est envoyé</button>`}</div>
 ${a.stage==="interview"?`<div style="max-width:280px"><label for="suite-${r.id}">Demander des nouvelles le</label><input type="date" id="suite-${r.id}" data-r="${r.id}" data-rd="suite" value="${h(r.suite||(r.at?apres(r.at,7):""))}"></div><div class="row"><button class="btn alt" data-act="copiersuite" data-r="${r.id}">Copier la demande de nouvelles</button></div>`:""}</div>`:""}
 <button class="link" data-act="retirerrdv" data-r="${r.id}">Retirer cette étape</button></div></details>`}
function vEntretiens(a){const s=a.sections,l=[...(a.rdv||[])].sort((x,y)=>(x.at||"9").localeCompare(y.at||"9")),d=l.at(-1),actif=["sent","interview"].includes(a.stage);
 return`${l.length?`<div>${l.map((r,i)=>rdvHtml(a,r,i,r===d&&a.stage!=="offer"&&a.stage!=="closed")).join("")}</div>`:`<p class="muted">Un appel, un test, un entretien : ajoute chaque étape quand elle arrive, Jasmine t'aide à la préparer.</p>`}
 ${actif?`<div class="row"><button class="btn alt" data-act="interview">${l.length?"Ajouter l'étape suivante":"Ajouter un rendez-vous"}</button></div>`:""}
 ${s.entretien?`<details><summary>Questions probables</summary><p class="pre">${h(s.entretien)}</p></details>`:""}`}

/* ---------- Envoi ---------- */
const mailA=(a,k)=>/^\S+@\S+\.\S+$/.test(a.contact||"")?`<a class="btn alt" href="mailto:${h(encodeURIComponent(a.contact).replace("%40","@"))}?subject=${h(encodeURIComponent((k==="relance"?"Suite à ma candidature":"Candidature")+(a.poste?" : "+a.poste:"")))}&body=${h(encodeURIComponent(a.sections[k]||""))}">Ouvrir le mail tout prêt</a>`:"";
function vEnvoi(a){const e=a.envoi||{},parMail=a.voie?a.voie==="mail":!!a.contact||(a.kind==="spontanee"&&!url(a.lien)),ligne=(k,t,b)=>`<li><button class="coche" data-act="coche" data-k="${k}" aria-pressed="${!!e[k]}"><i aria-hidden="true"></i>${t}</button>${b}</li>`;
 return`<ul class="pieces">${ligne("cv","Mon CV en PDF",`<button class="link" data-act="go" data-v="cv">L'enregistrer</button>`)}${ligne("lettre","Ma lettre",`<span><button class="link" data-act="go" data-v="lettre">En PDF</button> ou <button class="link" data-act="copysec" data-k="lettre">copiée</button></span>`)}${a.sections.mail?ligne("mail","Mon message d'accompagnement",`<button class="link" data-act="copysec" data-k="mail">Le copier</button>`):""}</ul>
 <div class="chips" role="group" aria-label="Comment postuler"><button class="chip" data-act="voie" data-k="site" aria-pressed="${!parMail}">Sur leur site</button><button class="chip" data-act="voie" data-k="mail" aria-pressed="${parMail}">Par mail</button></div>
 ${parMail?`<div style="max-width:380px"><label for="env-c">Adresse mail du recruteur</label><input type="email" id="env-c" data-f="contact" value="${h(a.contact)}"></div><ol class="guide"><li>Écris l'adresse, puis touche « Ouvrir le mail tout prêt ». Sinon, crée un nouveau mail et colle ton message.</li><li>Ajoute ton CV et ta lettre en pièces jointes.</li><li>Relis le nom de l'entreprise, puis envoie.</li></ol><div class="row" id="env-m">${mailA(a,"mail")}</div>`:`<ol class="guide"><li>Ouvre ${a.kind==="spontanee"?"leur site et cherche « Recrutement » ou « Candidature spontanée »":"l'offre et touche « Postuler »"}.</li><li>Ajoute ton CV en PDF. S'il y a une case pour la lettre, colle-la ou ajoute le PDF.</li><li>Vérifie ce que le site a rempli tout seul, puis envoie.</li></ol>${url(a.lien)?`<div class="row"><a class="btn" href="${h(a.lien)}" target="_blank" rel="noopener">${a.kind==="spontanee"?"Ouvrir le site":"Ouvrir l'offre"}</a></div>`:""}`}
 <p class="muted">Quand c'est parti, reviens ici pour faire fleurir ta branche.</p><div class="row"><button class="btn gold" data-act="sent">C'est envoyé</button><button class="link" data-act="ouvrirfin" data-k="retiree">L'offre n'existe plus</button></div>`}

/* ---------- Silence ---------- */
const attente=a=>a.attente||(a.followAt?apres(a.followAt,14):"");
function vSilence(a){if(a.stage!=="sent"||!a.followed)return"";const d=attente(a);return`<div class="qui-box stack"><p>${d&&d<=today()?"Toujours pas de nouvelles. Beaucoup d'entreprises ne répondent pas, et ce silence ne dit rien de toi.":`Relance faite. Si rien n'arrive d'ici ${nice(d)}, Jasmine te proposera de tourner la page.`}</p><div class="row"><button class="btn alt small" data-act="rerelance">Relancer une dernière fois</button><button class="btn alt small" data-act="finir" data-f="silence">Classer sans réponse</button></div></div>`}

/* ---------- Refus et autres fins ---------- */
const FINS={refus:"Refus",silence:"Sans réponse",retrait:"J'ai renoncé",retiree:"Offre retirée",classee:"Classée"};
const ETAPES={dossier:"Après ma candidature",appel:"Après un appel",test:"Après un test",entretien:"Après un entretien",final:"Après l'entretien final"};
const RAISONS=["Pas de raison donnée","Pas assez d'expérience","Un autre profil retenu","Un outil ou une compétence","Poste pourvu ou annulé","Salaire ou disponibilité","Autre"];
const etapeRefus=a=>a.refus?.etape||dernierRdv(a)?.type||"dossier";
const MOTREFUS={dossier:"Ils ont lu un dossier, pas rencontré une personne. Ce refus parle d'un tri, pas de ta valeur.",appel:"Ton dossier leur a donné envie de t'appeler. Cette partie-là a fonctionné.",test:"Tu es arrivée jusqu'au test. Ton profil les intéressait vraiment.",entretien:"Ils ont voulu te rencontrer. C'est décevant, et tu as le droit de l'être.",final:"Tu étais parmi les toutes dernières. C'est le refus le plus dur, et aussi celui qui montre que tu es tout près."};
function texteRefus(a){const t=etapeRefus(a),vu=t!=="dossier";return a.refus?.reponse??`Bonjour,\n\nMerci pour votre réponse${vu?" et pour le temps que vous m'avez accordé":""}. ${duPoste(a).replace(/^./,x=>x.toUpperCase())}${chez(a)} me plaisait beaucoup, je suis donc déçue, mais je comprends votre choix.\n\n${vu?"Auriez-vous un conseil à me donner, ou un point que je pourrais améliorer ? Votre retour me serait très utile.\n\n":""}Si un autre poste proche de mon profil s'ouvre, je serai heureuse d'en parler avec vous.\n\nBien cordialement,\n${signe()}`}
function vFin(){const a=get(cur);if(!a){view="apps";return vApps()}const r=a.refus||{},f=a.finChoix||a.fin||"refus",clos=a.stage==="closed",et=etapeRefus(a),rencontre=et!=="dossier";
 const choixF=`<div class="chips" role="group" aria-label="Que s'est-il passé ?">${["refus","silence","retiree","retrait"].map(k=>`<button class="chip" data-act="finchoix" data-k="${k}" aria-pressed="${f===k}">${FINS[k]}</button>`).join("")}</div>`;
 return`<button class="link" data-act="go" data-v="app">Retour à la candidature</button><div class="stack fin"><h1>${f==="refus"?"Ce ne sera pas celle-là":"Tourner la page"}</h1><p class="lead">${f==="refus"?MOTREFUS[et]:f==="silence"?"Pas de réponse n'est pas une réponse sur toi. On la classe, et on avance.":f==="retiree"?"L'offre n'existe plus. Ça arrive souvent, et tu n'y es pour rien.":"Dire non à un poste qui ne te va pas, c'est aussi bien choisir."}</p>
 ${choixF}
 ${f==="refus"?`<section class="stack"><h2>À quelle étape ?</h2><div class="chips" role="group" aria-label="Étape du refus">${Object.entries(ETAPES).map(([k,v])=>`<button class="chip" data-act="refusetape" data-k="${k}" aria-pressed="${et===k}">${v}</button>`).join("")}</div><h2>Ont-ils donné une raison ?</h2><div class="chips" role="group" aria-label="Raison du refus">${RAISONS.map(x=>`<button class="chip" data-act="refusraison" data-k="${h(x)}" aria-pressed="${r.raison===x}">${x}</button>`).join("")}</div><div><label for="rf-message">Leur message <span class="hint">facultatif</span></label><textarea id="rf-message" data-rf="message" rows="3">${h(r.message)}</textarea></div></section>`:""}
 ${clos&&!a.finChoix?`<p class="oui">C'est noté.</p>`:`<div class="row"><button class="btn" data-act="finir" data-f="${f}">Enregistrer</button></div>`}
 ${clos&&a.fin==="refus"&&f==="refus"?`<section class="qui-box stack"><h2>Leur répondre</h2><p class="muted">${rencontre?"Une réponse polie laisse la porte ouverte, et leur conseil peut t'aider pour la suite.":"Facultatif. Un mot aimable peut te rappeler à eux si un autre poste s'ouvre."}</p><textarea id="rf-reponse" data-rf="reponse" rows="9" aria-label="Ma réponse">${h(texteRefus(a))}</textarea><button class="btn alt" data-act="copierrefus">Copier la réponse</button><p class="hint">${OU}</p></section>
 ${rencontre?`<section class="qui-box stack"><h2>En tirer une seule chose</h2><p>Gemini relit tes notes avec toi et t'aide à choisir un point à travailler, un seul.</p><div class="row"><button class="btn" data-act="debrief">Copier et ouvrir Gemini</button></div><div><label for="rf-lecon">Ce que je garde pour la prochaine fois</label><textarea id="rf-lecon" data-rf="lecon" rows="3">${h(r.lecon)}</textarea></div><p class="hint">Sevan s'en servira pour ton prochain entraînement.</p></section>`:""}`:""}
 ${clos?`<div class="row"><button class="btn ${a.finChoix?"alt":""}" data-act="go" data-v="today">Revenir à l'accueil</button><button class="link" data-act="go" data-v="bilan">Comprendre où ça bloque</button></div>`:""}</div>`}
const lecons=()=>S.apps.map(a=>a.refus?.lecon).filter(Boolean).slice(-5);
const promptDebrief=a=>`Tu es une coach bienveillante et honnête. J'ai reçu un refus pour ${duPoste(a)}${chez(a)}, à cette étape : ${ETAPES[etapeRefus(a)].toLowerCase()}.
${a.refus?.raison?"\nRaison donnée : "+a.refus.raison:""}${a.refus?.message?"\nLeur message :\n"+a.refus.message:""}${(a.rdv||[]).filter(r=>r.bilan).map(r=>`\nMes notes, ${TYPES[r.type].toLowerCase()} :\n${r.bilan}`).join("")}

${who(a)}
${a.annonce?"\nL'OFFRE\n"+a.annonce+"\n":""}
Pose-moi trois questions au maximum, une par une, pour comprendre ce qui s'est passé. Ensuite, dis-moi ce qui a bien fonctionné, puis UNE seule chose à travailler, avec un exercice de dix minutes. Distingue ce que l'on sait de ce que l'on suppose. Un refus peut aussi ne rien dire de moi : dis-le si c'est le cas.`;

/* ---------- Proposition ---------- */
function vOffre(a){const p=a.propo||(a.propo={}),c=(k,l,ph="",t="text")=>`<div><label for="po-${k}">${l}</label><input type="${t}" id="po-${k}" data-po="${k}" value="${h(p[k])}" placeholder="${ph}"></div>`;
 return a.accepte?`<p class="note">Félicitations ${h(S.profile.prenom)} ! Tu as dit oui. Pense à prévenir les autres entreprises en cours.</p>`:`<p class="note">Félicitations ${h(S.profile.prenom)} ! Prends le temps de lire la proposition avant de répondre.</p><div class="grid2">${c("salaire","Salaire proposé","Brut par an")}${c("contrat","Contrat et période d'essai")}${c("debut","Date de début","","date")}${c("limite","Répondre avant le","","date")}</div><div class="qui-box"><h3>À vérifier par écrit</h3><ul class="promesse"><li>Le salaire fixe, et la part variable s'il y en a une</li><li>Le type de contrat et la période d'essai</li><li>Le lieu, les horaires et le télétravail</li><li>Les avantages : mutuelle, transports, tickets restaurant</li></ul></div><div class="row"><button class="btn" data-act="repondre">Préparer ma réponse avec Gemini</button></div><div class="row"><button class="btn gold" data-act="accepter">J'accepte le poste</button><button class="btn alt" data-act="ouvrirfin" data-k="retrait">Je refuse le poste</button></div>`}
const promptOffre=a=>{const p=a.propo||{},s=rep(QZ.find(q=>q.k==="salaire")||{}),priv=QZ.find(q=>q.k==="salaire");return`On me propose ${duPoste(a)}${chez(a)}. Aide-moi à répondre.
Salaire proposé : ${p.salaire||"à préciser"}
Contrat : ${p.contrat||"à préciser"}
Début : ${p.debut?nice(p.debut):"à préciser"}
${s&&priv&&!isPriv(priv)?"Mon minimum : "+s+"\n":""}
${who(a)}

1) Dis-moi quelles informations manquent et lesquelles demander par écrit.
2) Compare ce salaire à ce qui se pratique en France pour ce poste et ce niveau d'expérience. Donne la source et la date de chaque chiffre. Si tu ne trouves pas, dis-le.
3) Écris trois messages courts et chaleureux : accepter, demander une amélioration précise, demander quelques jours de réflexion.
N'invente aucune information sur l'entreprise.`};

/* ---------- Bilan : où ça bloque ---------- */
const cleNom=s=>(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
function deja(e){const k=cleNom(e);if(!k)return null;const a=S.apps.filter(x=>x.sentAt&&!x.example&&cleNom(x.entreprise)===k).at(-1),p=S.passe.filter(x=>cleNom(x.e)===k).sort((x,y)=>x.d.localeCompare(y.d)).at(-1);if(a)return{d:a.sentAt,f:a.stage==="closed"?a.fin:""};return p?{d:p.d,f:p.f}:null}
const mois=d=>d?new Date(d.slice(0,7)+"-15T12:00").toLocaleDateString("fr-FR",{month:"long",year:"numeric"}):"";
const notaDeja=e=>{const x=deja(e);return x?`<p class="att">Tu as déjà écrit à cette entreprise${x.d?" en "+mois(x.d):""}${x.f==="refus"?". Un refus pour un poste n'empêche pas de réessayer pour un autre":""}.</p>`:""};
function comptes(){const A=S.apps.filter(a=>a.sentAt&&!a.example),R=a=>(a.rdv||[]).length||["interview","offer"].includes(a.stage)||(a.refus&&a.refus.etape&&a.refus.etape!=="dossier"),F=a=>(a.rdv||[]).some(r=>r.type==="final")||a.refus?.etape==="final"||a.stage==="offer",P=S.passe,av=k=>Math.max(0,Math.round(+S.avant[k]||0));
 const v={env:Math.max(av("env"),P.length),rep:Math.max(av("rep"),P.filter(x=>x.f==="refus"||x.et!=="dossier").length),ent:Math.max(av("ent"),P.filter(x=>x.et!=="dossier").length),fin:Math.max(av("fin"),P.filter(x=>x.et==="final").length),off:0};
 v.env+=A.length;v.rep+=A.filter(a=>a.replied||a.fin==="refus"||R(a)).length;v.ent+=A.filter(R).length;v.fin+=A.filter(F).length;v.off=A.filter(a=>a.stage==="offer").length;
 v.ent=Math.max(v.ent,v.fin);v.rep=Math.max(v.rep,v.ent);v.env=Math.max(v.env,v.rep);return v}
function raisons(){const g={};for(const x of[...S.passe.map(p=>p.r),...S.apps.filter(a=>a.fin==="refus"&&!a.example).map(a=>a.refus?.raison)])if(x&&x!==RAISONS[0]&&x!=="Autre")g[x]=(g[x]||0)+1;return Object.entries(g).sort((a,b)=>b[1]-a[1])}
function diag(){const c=comptes();if(c.env<10)return{t:"Il est trop tôt pour conclure",p:"Avec moins de dix candidatures, le hasard compte trop. Ajoute celles d'avant, même à peu près.",l:[]};
 if(c.ent/c.env<.08)return{t:"Ça se joue avant l'entretien",p:`${c.ent?`${c.ent} entretien${c.ent>1?"s":""}`:"Aucun entretien"} pour ${c.env} candidatures : presque personne ne t'a encore rencontrée. Ce n'est donc pas toi qu'on refuse, c'est le tri des dossiers qui bloque.`,l:[["Vise plus juste","Garde surtout les offres à trois pétales, et regarde l'expérience demandée avant d'écrire.","veille","Voir ces offres"],["Écris aux entreprises en direct","Une candidature spontanée arrive dans une pile beaucoup plus petite.","firms","Choisir une entreprise"],["Moins, mais mieux","Une ou deux candidatures très adaptées par jour, avec tes mots à toi dans chaque lettre.","profile#voix","Ajouter ma voix"]]};
 if(!c.fin&&!c.off)return{t:"Ton dossier marche, l'entretien se travaille",p:`${c.ent} entreprise${c.ent>1?"s ont":" a"} voulu te rencontrer. La suite se gagne avec de l'entraînement.`,l:[["Entraîne-toi à voix haute","Dix minutes avec Sevan avant chaque échange.","prep","M'entraîner"],["Prépare trois histoires","Un moment de fierté, un client difficile, une erreur corrigée.","quiz","Retrouver mes réussites"]]};
 if(!c.off)return{t:"Tu arrives jusqu'au bout",p:"Aller en finale veut dire que ton profil convient. Il reste à faire la différence sur la motivation et la projection dans le poste.",l:[["Demande toujours un retour","C'est après une finale que les conseils sont les plus précis.","apps","Voir mes candidatures"],["Prépare la finale autrement","Trois idées concrètes pour tes premiers mois, et ta fourchette de salaire.","prep","M'entraîner"]]};
 return{t:"Une proposition est arrivée",p:"Tout le chemin a servi. Prends le temps de bien choisir.",l:[]}}
function mord(){const A=S.apps.filter(a=>a.sentAt&&!a.example);if(A.length<8)return"";const g=(t,k)=>{const o={};A.forEach(a=>{const x=k(a);if(!x)return;(o[x]??=[0,0])[0]++;if((a.rdv||[]).length||["interview","offer"].includes(a.stage))o[x][1]++});const l=Object.entries(o).filter(x=>x[1][0]>2).sort((a,b)=>b[1][1]/b[1][0]-a[1][1]/a[1][0]).slice(0,4);return l.length?`<h3>${t}</h3><ul class="list">${l.map(x=>`<li><span>${h(x[0])}</span><b>${x[1][1]} sur ${x[1][0]}</b></li>`).join("")}</ul>`:""};const x=g("Par site",a=>a.source)+g("Par présentation de CV",a=>MODELES[a.modeleEnvoye]?.[0])+g("Par type de candidature",a=>a.kind==="spontanee"?"Spontanée":"Réponse à une offre");return x?`<section class="sec stack"><h2>Où ça mord</h2><p class="muted">Rendez-vous obtenus, sur les candidatures envoyées.</p>${x}</section>`:""}
function derniersMois(){const l=[],d=new Date();d.setDate(15);for(let i=0;i<12;i++){l.push(iso(d).slice(0,7));d.setMonth(d.getMonth()-1)}return l}
let moisCh="";
function vBilan2(){const c=comptes(),d=diag(),r=raisons(),max=Math.max(1,c.env),P=S.passe,L=derniersMois();if(!moisCh)moisCh=L.find(m=>!S.vu["mois"+m])||L[0];
 const barre=(t,n)=>`<li><span>${t}</span><b>${n}</b><i><u style="width:${n?Math.max(1.5,n/max*100):0}%"></u></i></li>`,n=(k,l)=>`<div><label for="av-${k}">${l}</label><input type="number" min="0" inputmode="numeric" id="av-${k}" data-av="${k}" value="${h(S.avant[k]??"")}"></div>`;
 return`<button class="link" data-act="go" data-v="apps">Retour à mes candidatures</button><h1>Où ça bloque, et quoi essayer</h1>${aide(22)}<p class="lead">Un refus seul n'apprend pas grand-chose. Mis ensemble, ils montrent à quel endroit agir.</p>
 <div class="cols" style="margin-top:28px"><div><section class="next"><h2>${d.t}</h2><p>${d.p}</p></section>
 ${d.l.length?`<section class="sec"><h2>À essayer ces deux prochaines semaines</h2><ul class="list">${d.l.map(x=>`<li><div class="t"><b>${x[0]}</b><span>${x[1]}</span></div><button class="btn alt small" data-act="versici" data-v="${x[2]}">${x[3]}</button></li>`).join("")}</ul></section>`:""}
 <section class="sec stack"><h2>L'analyse de Gemini</h2><p class="muted">Il cherche ce qui revient dans tes candidatures. Il reçoit les entreprises, les postes, les étapes et les raisons, avec ton profil.</p><div class="row"><button class="btn" data-act="askbilan">Copier et ouvrir Gemini</button></div>${S.analyse?`<div class="qui-box"><h3>Dernière analyse</h3><p class="pre">${h(S.analyse)}</p></div>`:""}<div><label for="ana">Colle ici sa réponse</label><textarea id="ana" rows="3"></textarea></div><button class="btn alt" data-act="savebilan">Garder cette analyse</button></section></div>
 <aside class="stack"><section><h2>Ton chemin</h2><ul class="barres">${barre("Candidatures",c.env)}${barre("Réponses",c.rep)}${barre("Entretiens",c.ent)}${barre("Finales",c.fin)}${barre("Propositions",c.off)}</ul></section>
 ${mord()}${r.length?`<section class="sec"><h2>Raisons données</h2><ul class="list">${r.slice(0,4).map(x=>`<li><span>${h(x[0])}</span><b>${x[1]}</b></li>`).join("")}</ul></section>`:""}</aside></div>
 <section class="sec stack" id="avant" style="max-width:760px"><h2>Tes candidatures d'avant Jasmine</h2><p class="muted">Pas besoin de tout reprendre. Des nombres approximatifs suffisent déjà pour un premier bilan.</p><div class="grid2">${n("env","Candidatures envoyées")}${n("rep","Réponses reçues")}${n("ent","Entretiens passés")}${n("fin","Entretiens finaux")}</div><div class="row"><button class="btn alt" data-act="majbilan">Mettre à jour le bilan</button></div>
 <details ${P.length?"":""} id="reprise"><summary>Les retrouver dans ma boîte mail avec Gemini</summary><div class="stack"><p>Mois par mois, pour ne rien oublier. Choisis un mois, colle la demande dans Gemini, puis rapporte sa réponse.</p><div class="chips" role="group" aria-label="Mois">${L.map(m=>`<button class="chip" data-act="mois" data-m="${m}" aria-pressed="${moisCh===m}">${mois(m)}${S.vu["mois"+m]?" ✓":""}</button>`).join("")}</div><div class="row"><button class="btn" data-act="askpasse">Copier et ouvrir Gemini</button></div><p class="muted">Gemini demande l'accès à Gmail la première fois. C'est à toi de choisir si tu l'acceptes. Il peut en oublier : le nombre écrit au-dessus reste ta référence.</p><div><label for="passerep">Réponse de Gemini</label><textarea id="passerep" rows="4"></textarea></div><button class="btn alt" data-act="savepasse">Ajouter à mon bilan</button></div></details>
 ${P.length?`<details><summary>${P.length} candidature${P.length>1?"s":""} retrouvée${P.length>1?"s":""}</summary><ul class="list">${[...P].sort((a,b)=>b.d.localeCompare(a.d)).map(x=>`<li><div class="t"><b>${h(x.e)}</b><span>${h([x.p,mois(x.d),x.f==="refus"?ETAPES[x.et]:FINS[x.f],x.r].filter(Boolean).join(", "))}</span></div><button class="link" data-act="oterpasse" data-id="${h(x.id)}">Retirer</button></li>`).join("")}</ul></details>`:""}</section>`}
const promptPasse=m=>{const[y,mo]=m.split("-").map(Number),f=new Date(y,mo,1,12);return`@Gmail Cherche dans ma boîte mail les messages liés à mes candidatures à un emploi, reçus ou envoyés entre le ${m}-01 et le ${iso(f)} (date de fin non comprise) : accusés de réception, refus, invitations à un entretien. Lis seulement ces messages. Regroupe les messages d'une même candidature sur une seule ligne.

Donne le résultat ainsi, une candidature par ligne, sans rien ajouter avant ni après :
[CANDIDATURES]
Entreprise | Poste | Date (AAAA-MM-JJ) | Issue | Étape | Raison
Issue : « refus » ou « sans réponse ».
Étape atteinte : « dossier », « appel », « test », « entretien » ou « final ».
Raison : ${RAISONS.map(x=>`« ${x} »`).join(", ")}.
Écris « ? » quand une information manque. N'invente rien. S'il n'y a rien, laisse la rubrique vide.`};
function lirePasse(t){const i=t.search(/\\?\[\s*CANDIDATURES\s*\\?\]/i),o=[];for(const l of(i<0?t:t.slice(i)).split("\n")){const c=l.replace(/^[\s|*•-]+|[\s|]+$/g,"").split("|").map(x=>x.trim().replace(/^\*+|\*+$/g,""));if(c.length<4||!c[0]||c[0]==="?"||/^entreprise$|^:?-{2}/i.test(c[0]))continue;const v=x=>!x||x==="?"?"":x,s=cleNom(c.slice(3,5).join(" ")),d=/^\d{4}-\d\d-\d\d$/.test(c[2])?c[2]:"",e=v(c[0]).slice(0,90),p=v(c[1]).slice(0,140);
 const et=/final/.test(s)?"final":/test|cas pratique/.test(s)?"test":/entretien/.test(s)?"entretien":/appel|telephon/.test(s)?"appel":"dossier";
 o.push({id:"p:"+cleNom(e)+":"+cleNom(p)+":"+d.slice(0,7),e,p,d,f:/sans reponse|attente|accus/.test(s)?"silence":"refus",et,r:RAISONS.find(x=>cleNom(x)===cleNom(c[5]))||""})}return o}
function promptBilan(){const c=comptes(),l=[...S.passe.map(x=>[x.e,x.p,x.d,x.f==="refus"?ETAPES[x.et]:FINS[x.f],x.r]),...S.apps.filter(a=>a.sentAt&&!a.example).map(a=>[a.entreprise,a.poste,a.sentAt,a.stage==="closed"?a.fin==="refus"?ETAPES[etapeRefus(a)]:FINS[a.fin]:STAGES[a.stage],a.refus?.raison||"",a.source])].slice(-150),L=lecons();
return`Tu es une coach en recherche d'emploi, honnête et bienveillante, spécialiste du marketing digital en France. Aide-moi à comprendre où mes candidatures bloquent.

MES CHIFFRES, à peu près
${c.env} candidatures, ${c.rep} réponses, ${c.ent} entretiens, ${c.fin} entretiens finaux, ${c.off} proposition${c.off>1?"s":""}.
${l.length?`\nLE DÉTAIL CONNU (${l.length})\n${l.map(x=>x.filter(Boolean).join(" | ")).join("\n")}\n`:""}${L.length?`\nCE QUE J'AI NOTÉ APRÈS MES REFUS\n${L.map(x=>"- "+x).join("\n")}\n`:""}
${who()}

Cherche ce qui revient : type de poste, expérience demandée, taille ou secteur de l'entreprise, étape, raison. Dis clairement ce qui est sûr, ce qui est probable, et ce qu'on ne peut pas savoir avec ces données. N'invente ni chiffre ni statistique. Ne me fais pas la morale et ne minimise pas.

Réponds avec ce titre seul sur sa ligne, puis 1 500 caractères au maximum :
[BILAN]
Ce qui marche : 2 points
Ce qui bloque : 2 points, avec l'indice qui te le fait dire
À essayer pendant deux semaines : 3 actions précises
À arrêter : 1 chose`}

/* ---------- Sa voix ---------- */
const TICS=[[/je me permets de/i,"je me permets de"],[/c['’]est avec (?:un )?(?:grand |vif |r[ée]el )?(?:enthousiasme|int[ée]r[êe]t|plaisir)/i,"c'est avec enthousiasme"],[/dynamique et motiv[ée]e|motiv[ée]e et dynamique/i,"dynamique et motivée"],[/fort[e]? de (?:mon|mes|cette|ces)/i,"forte de mon expérience"],[/au c(?:œ|oe)ur d/i,"au cœur de"],[/mettre à profit|mettre mes compétences au service/i,"mettre à profit"],[/r[ée]sonne|fait [ée]cho|font [ée]cho/i,"résonne, fait écho"],[/non seulement/i,"non seulement… mais aussi"],[/\bsynergie/i,"synergie"],[/\bincarne/i,"incarne"],[/à la crois[ée]e/i,"à la croisée de"],[/s['’]inscri(?:t|vent) (?:parfaitement |pleinement )?dans/i,"s'inscrit dans"],[/v[ée]ritable(?:ment)?/i,"véritable"],[/parfaite ad[ée]quation|en parfaite/i,"en parfaite adéquation"],[/passionn[ée]e (?:par|de)/i,"passionnée par"],[/\blevier/i,"levier"],[/m['’]a (?:tout de suite |imm[ée]diatement )?(?:interpell|s[ée]dui)/i,"m'a immédiatement séduite"],[/—/,"le tiret long « — »"]];
function tics(t){if(!t)return[];const o=TICS.filter(x=>x[0].test(t)).map(x=>x[1]),n=(t.match(/[^.!?\n]+[.!?]/g)||[]).map(x=>x.trim().split(/\s+/).length).filter(x=>x>2);let plat=false;if(n.length>5){const m=n.reduce((a,b)=>a+b)/n.length;plat=Math.sqrt(n.reduce((a,b)=>a+(b-m)**2,0)/n.length)/m<.28}return{mots:o,plat}}
function vVoix(a){const s=a.sections;if(!s.lettre)return"";const x=tics([s.cvAccroche,s.lettre,s.mail].join("\n")),y=tics(s.lettre),l=[];if(x.mots.length)l.push(`Tournures qu'on voit partout : ${x.mots.join(", ")}.`);if(y.plat)l.push("Tes phrases ont presque toutes la même longueur. Coupes-en une, allonges-en une autre.");
 return`<div class="qui-box stack voix" id="voix-a"><h3>Est-ce que ça te ressemble ?</h3>${l.length?`<ul>${l.map(z=>`<li>${h(z)}</li>`).join("")}</ul>`:`<p class="oui">Rien ne sonne automatique.</p>`}<div class="row"><button class="btn alt" data-act="voix">Corriger avec Gemini</button><button class="link" data-act="keep">Vérifier de nouveau</button></div><p class="hint">${S.profile.voix?"Gemini s'appuie sur le texte que tu as écrit toi-même.":`Encore mieux : <button class="link" style="padding:0" data-act="versici" data-v="profile#voix">ajoute un texte écrit par toi</button>, Gemini suivra ta façon de parler.`} Rien n'est obligatoire ici. Un détail vrai suffit souvent à sortir du lot.</p></div>`}
const maVoix=a=>`${S.profile.voix?`\nMA FAÇON D'ÉCRIRE (un texte de moi, pour le ton seulement, n'en reprends pas les faits)\n${S.profile.voix.slice(0,3000)}\n`:""}${a?.mots?`\nCE QUI ME PLAÎT ICI, AVEC MES MOTS (garde ces idées et mes expressions)\n${a.mots}\n`:""}`;
const NATUREL="Écris comme une vraie personne : phrases de longueurs variées, mots simples, un détail concret de mon parcours, aucune formule toute faite. N'utilise pas de tiret long, ni les tournures « je me permets », « forte de », « au cœur de », « résonne », « véritable », « non seulement… mais aussi », « passionnée par ».";
const promptVoix=a=>`Réécris cette lettre de motivation pour qu'elle sonne comme moi. ${NATUREL} ${TRUTH} Garde les mêmes faits et entre ${S.lettre.min} et ${S.lettre.max} caractères espaces compris.
${maVoix(a)}
Donne seulement la lettre, sans commentaire.

LA LETTRE
${a.sections.lettre}`;

/* ---------- Actions ---------- */
const rdvDe=d=>get(cur).rdv.find(r=>r.id===d.r);
const A3={
 keep:()=>keep(),voie(d){get(cur).voie=d.k;save();keep()},
 interview(){const a=get(cur);if(a.stage==="sent"||a.stage==="closed"){a.stage="interview";delete a.fin}const n=a.rdv.length,r={id:"r"+Date.now().toString(36),type:n?"entretien":"appel",at:""};a.rdv.push(r);a.replied=true;save();keep();if(!n)fete();toast(n?"Étape ajoutée. Note la date.":"Bravo ! Note la date pour te préparer.");$("#at-"+r.id)?.focus()},
 retirerrdv(d){const a=get(cur),r=rdvDe(d);if((r.at||r.bilan||r.prep)&&!confirm("Retirer cette étape et ses notes ?"))return;a.rdv=a.rdv.filter(x=>x!==r);majIv(a);if(!a.rdv.length&&a.stage==="interview")a.stage="sent";save();keep()},
 sim(d){const a=get(cur);toGemini(promptSim(a,d.r&&rdvDe(d)))},
 async copiermerci(d){toast(await copy(texteMerci(get(cur),rdvDe(d)))?"Copié":"La copie a échoué. Sélectionne le texte et copie-le.")},
 async copiersuite(d){toast(await copy(texteSuite(get(cur),rdvDe(d)))?"Copié. Colle-le dans ton mail.":"La copie a échoué.")},
 remercie(d){const r=rdvDe(d);r.remercie=today();r.suite=r.suite||apres(r.at,7);save();keep();toast("C'est noté. On demandera des nouvelles "+nice(r.suite)+".")},
 coche(d,b){const a=get(cur);(a.envoi??={})[d.k]=!a.envoi[d.k];save();b.setAttribute("aria-pressed",a.envoi[d.k])},
 followed(){const a=get(cur);a.followed=true;a.attente=plus(14);save();keep();toast("Relance notée")},
 rerelance(){const a=get(cur);a.followed=false;a.followAt=today();save();keep();$("#e4").scrollIntoView();toast("Le message de relance est juste ici.")},
 no(){A3.ouvrirfin({k:"refus"})},close(){A3.ouvrirfin({k:"silence"})},
 ouvrirfin(d){const a=get(cur);if(a.stage==="closed")delete a.finChoix;else a.finChoix=d.k;go("fin")},
 finchoix(d){get(cur).finChoix=d.k;save();keep()},
 refusetape(d){const a=get(cur);(a.refus??={}).etape=d.k;save();keep()},
 refusraison(d){const a=get(cur),r=a.refus??={};r.raison=r.raison===d.k?"":d.k;save();keep()},
 finir(d){const a=get(cur);if(d.f==="refus"){const r=a.refus??={};r.etape=etapeRefus(a);r.le??=today();a.replied=true}a.fin=d.f;delete a.finChoix;a.stage="closed";a.finLe=today();save();if(d.f==="refus")go("fin",a.id);else{go("apps");toast("C'est classé. Tu peux passer à la suite.")}},
 async copierrefus(){toast(await copy(texteRefus(get(cur)))?"Copié":"La copie a échoué. Sélectionne le texte et copie-le.")},
 debrief:()=>toGemini(promptDebrief(get(cur))),
 reopen(){const a=get(cur);delete a.fin;delete a.finChoix;a.stage=a.rdv.length?"interview":a.sentAt?"sent":"prep";save();keep()},
 repondre:()=>toGemini(promptOffre(get(cur))),
 accepter(){const a=get(cur);a.accepte=today();save();fresh=a.id;go("today");fete(90);toast("Tu as réussi. Bravo, vraiment.")},
 versici(d){const[v,y]=d.v.split("#");if(["veille","firms"].includes(v)){seg=v;if(v==="veille"){age="all";sect=""}go("offers")}else{go(v);if(y){const x=document.getElementById(y);if(x){x.scrollIntoView();x.querySelector("textarea")?.focus({preventScroll:true})}}}},
 mois(d){moisCh=d.m;const y=scrollY;render();$("#reprise").open=true;scrollTo(0,y)},
 askpasse:()=>toGemini(promptPasse(moisCh)),
 savepasse(){const t=$("#passerep").value;if(!t.trim())return toast("Colle d'abord la réponse de Gemini.");const l=lirePasse(t),vide=/\[\s*CANDIDATURES\s*\\?\]/i.test(t);if(!l.length&&!vide)return toast("Aucune candidature reconnue. Copie toute la réponse de Gemini, puis recolle-la.");const ids=new Set(S.passe.map(x=>x.id)),n=[];for(const x of l)if(!ids.has(x.id)){ids.add(x.id);n.push(x)}S.supp=S.supp.filter(x=>!n.some(y=>y.id===x));S.passe.push(...n);S.vu["mois"+moisCh]=true;moisCh="";save();render();$("#reprise").open=true;$("#avant").scrollIntoView();toast(n.length?`${n.length} candidature${n.length>1?"s":""} ajoutée${n.length>1?"s":""}. Tu peux passer au mois suivant.`:"Rien de nouveau pour ce mois.")},
 oterpasse(d){S.passe=S.passe.filter(x=>x.id!==d.id);S.supp.push(d.id);save();keep()},
 majbilan(){save();keep();scrollTo(0,0)},
 askbilan:()=>toGemini(promptBilan()),
 savebilan(){const t=$("#ana").value.trim(),r=parse(t).bilan||(t.length>60?clean(t):"");if(!r)return toast("Colle d'abord la réponse de Gemini.");S.analyse=r.slice(0,4000);save();keep();toast("Analyse gardée. Nané en tiendra compte.")},
 voix(){toGemini(promptVoix(get(cur)))}
};
