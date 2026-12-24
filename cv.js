"use strict";
/* Les présentations du CV : une ou deux zones, photo et couleur au choix. Toujours du vrai texte, dans un ordre lisible par un logiciel. */
const MODELES={
 sobre:["Sobre","Une colonne, noir sur blanc. Le plus sûr quand un logiciel trie."],
 elegant:["Élégant","Une colonne, titres fins, photo ronde."],
 moderne:["Moderne","Une colonne, tes résultats en premier."],
 signature:["Signature","Deux zones, grand nom, photo à l'angle."],
 colonne:["Colonne","Deux zones, bande de couleur et grande photo."],
 bandeau:["Bandeau","Deux zones, en-tête de couleur avec photo."],
 atelier:["Atelier","Deux zones, photo en arche, esprit beauté."]};
const DEUX=["signature","colonne","bandeau","atelier"],AVECPHOTO=["elegant",...DEUX];
const TEINTES={grenat:["Grenat","#8f1029"],nuit:["Bleu nuit","#1f3350"],sapin:["Vert sapin","#23503f"],prune:["Prune","#5b2a52"],cuivre:["Cuivre","#84431f"],encre:["Encre","#2b2b2e"]};
const teinte=()=>(TEINTES[S.profile.teinte]||TEINTES.grenat)[1];
function conseilCV(a){const f=firm(a.entreprise),x=[a.presentation,a.annonce].join(" "),sec=f?.secteur||(/cosm[ée]ti|beaut[ée]|maquillage|parfum|mode\b|luxe|joaill|g[âa]teau|p[âa]tiss|gastronom/i.test(x)?"beaute":/start-?up|saas|logiciel|agence|application|plateforme/i.test(x)?"digital":"");
 if(enAnglais(a))return["sobre","L'annonce est en anglais : la présentation sobre, sans photo, est la plus attendue."];
 if(PORTAIL.test(a.lien||""))return["sobre","Tu postules par un grand site ou un formulaire. Un logiciel peut lire ton CV avant une personne, une seule colonne est plus sûre."];
 if(["beaute","mode"].includes(sec))return["signature","Dans cet univers, l'image compte. Deux zones et ta photo donnent un CV soigné."];
 if(sec==="food")return["atelier","Une présentation chaleureuse, avec ta photo, va bien à une marque gourmande."];
 if(sec==="digital")return["bandeau","Clair et rapide à parcourir, comme on aime dans le digital."];
 return["sobre","On connaît mal l'entreprise : la version sobre convient partout."]}
const modele=a=>MODELES[a.modele]?a.modele:conseilCV(a)[0];
const photoHtml=()=>/^data:image\/(jpeg|png);base64,[\w+/=]+$/.test(S.profile.photo||"")&&!S.profile.sansPhoto?`<img src="${S.profile.photo}" alt="">`:S.profile.sansPhoto?"":`<div class="ph" aria-hidden="true">Ta photo</div>`;
function cvHtml(a,m=modele(a)){const p=S.profile,c=cvData(a),fr=!(a.sections.cvForm&&enAnglais(a)),L=MOTS[fr?"fr":"en"],sec=(t,b,k="")=>b?`<section${k?` class="${k}"`:""}><h2>${t}</h2>${b}</section>`:"",li=l=>l.length?`<ul>${l.map(y=>`<li>${h(y)}</li>`).join("")}</ul>`:"",outils=S.tools.filter(t=>!has(t,c.comp)&&!LANGS.includes(t));
 const bloc=(t,l,d,pts=[])=>`<div class="xp"><div class="li"><div><b>${h(t)}</b>${l?`<em>, ${h(l)}</em>`:""}</div><span>${h(d)}</span></div>${li(pts)}</div>`;
 const profil=sec(L[0],c.accroche&&`<p>${h(c.accroche)}</p>`),res=sec(L[1],li(c.res)),xp=sec(L[4],c.xp.map(x=>bloc(x.poste,x.chez,x.dates,x.pts)).join("")),form=sec(L[5],c.dipl.map(x=>{const y=x.split("|").map(z=>z.trim());return bloc(y[0],y[1],y[2])}).join("")),coord=[p.ville,p.tel,p.mail,p.lien].filter(Boolean),titre=`<h1>${h(p.prenom)} ${h(p.nom)}</h1>${c.titre?`<div class="role">${h(c.titre)}</div>`:""}`,dispo=p.dispo&&fr?p.dispo:"";
 if(!DEUX.includes(m)){const comp=sec(L[2],c.comp&&`<p>${h(c.comp)}</p>${outils.length?`<p>${L[3]}${h(outils.join(", "))}</p>`:""}`);
  return`<header class="tete">${m==="elegant"?photoHtml():""}<div>${titre}<div class="contact">${coord.map(h).join(" | ")}</div>${dispo?`<div class="contact">${h(dispo)}</div>`:""}</div></header>
 ${profil}${m==="moderne"?res+comp+xp:comp+res+xp}${form}${sec(L[6],c.lang&&`<p>${h(c.lang)}</p>`)}${L[7]?sec(L[7],p.interets&&`<p>${h(p.interets)}</p>`):""}`}
 const puces=t=>`<ul class="puces">${(t||"").split(/\n|,(?![^(]*\))/).map(x=>x.replace(/^[-•*]\s*/,"").trim()).filter(Boolean).map(x=>`<li>${h(x)}</li>`).join("")}</ul>`,haut=m==="signature"||m==="bandeau",contact=`<div class="contact">${[...coord,dispo].filter(Boolean).map(x=>`<span>${h(x)}</span>`).join("")}</div>`;
 return`<header class="cv-h">${haut?photoHtml():""}<div>${titre}${haut?contact:""}</div></header><div class="corps">${profil}${res}${xp}${form}</div><aside class="cote">${haut?"":photoHtml()+sec(fr?"Contact":"Contact",contact)}${sec(L[2],c.comp&&puces(c.comp))}${outils.length?sec(fr?"Outils":"Tools",haut?puces(outils.join(",")):`<p>${h(outils.join(", "))}</p>`):""}${sec(L[6],c.lang&&puces(c.lang))}${L[7]?sec(L[7],p.interets&&`<p>${h(p.interets)}</p>`):""}</aside>`}
const feuilleCV=(a,m)=>`<div class="a4 m-${m} ${DEUX.includes(m)?"deux":""}" style="--t:${teinte()}">${cvHtml(a,m)}</div>`;
function vSheet(){const a=get(cur);if(!a){view="apps";return vApps()}const cv=view==="cv",ko=cv&&/à compléter/i.test(cvHtml(a)),m=modele(a),[cm,cp]=conseilCV(a);
 return`<div class="noprint"><button class="link" data-act="go" data-v="app">Retour à la candidature</button><div class="row between" style="margin-top:6px"><h1>${cv?"Ton CV":"Ta lettre"}</h1><button class="btn" data-act="print">Enregistrer en PDF</button></div><p class="muted wide" style="margin-top:10px">${TOUCH?"Dans l'écran d'impression, touche l'icône de partage pour enregistrer le PDF.":"Dans la fenêtre qui s'ouvre, choisis « Enregistrer au format PDF »."}</p>${ko?`<p class="note" style="margin-top:14px">Il reste des parties « à compléter » dans ton profil.</p>`:""}
 ${cv?`<div class="modeles" role="group" aria-label="Présentation du CV">${Object.entries(MODELES).map(([k,v])=>`<button data-act="modele" data-m="${k}" aria-pressed="${m===k}" aria-label="${h(v[0]+". "+v[1])}"><span class="vign" aria-hidden="true">${feuilleCV(a,k)}</span><b>${v[0]}</b>${cm===k?`<span class="tag neuf">Conseillé ici</span>`:""}<span class="d">${v[1]}</span></button>`).join("")}</div><p class="muted wide" style="margin-top:14px">${h(cp)}</p>`:""}
 <div class="row reglages">${m==="sobre"?"":`<div class="teintes" role="group" aria-label="Couleur">${Object.entries(TEINTES).map(([k,v])=>`<button data-act="teinte" data-k="${k}" style="background:${v[1]}" aria-label="${v[0]}" title="${v[0]}" aria-pressed="${teinte()===v[1]}"></button>`).join("")}</div>`}${cv&&AVECPHOTO.includes(m)?`<button class="btn alt small" data-act="photo">${S.profile.photo?"Changer la photo":"Ajouter ma photo"}</button><button class="chip" data-act="sansphoto" aria-pressed="${!!S.profile.sansPhoto}">Sans photo</button>`:""}</div></div>
 <div class="sheet-wrap">${cv?feuilleCV(a,m):`<div class="a4 m-${m} courrier" style="--t:${teinte()}">${letterHtml(a)}</div>`}</div>`}
const A5={teinte(d){S.profile.teinte=d.k;save();keep()},sansphoto(){S.profile.sansPhoto=!S.profile.sansPhoto;save();keep()}};
