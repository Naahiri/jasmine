"use strict";
/* Mode clair ou sombre. Automatique : sombre si l'appareil est en sombre, ou de 20 h à 7 h. Le choix reste propre à chaque appareil. */
const Theme={cle:"jasmine-theme",mq:matchMedia("(prefers-color-scheme:dark)"),
 choix(){try{const c=localStorage.getItem(this.cle);return["clair","sombre"].includes(c)?c:"auto"}catch(_){return"auto"}},
 auto(){const h=new Date().getHours();return this.mq.matches||h>=20||h<7?"sombre":"clair"},
 actif(){const c=this.choix();return c==="auto"?this.auto():c},
 poser(c){try{c==="auto"?localStorage.removeItem(this.cle):localStorage.setItem(this.cle,c)}catch(_){}this.peindre()},
 peindre(){const a=this.actif(),r=document.documentElement;if(r.dataset.theme!==a)r.dataset.theme=a;const m=document.querySelector("meta[name=theme-color]");if(m)m.content=a==="sombre"?"#6d0a1b":"#c8102e"}};
Theme.peindre();Theme.mq.addEventListener("change",()=>Theme.peindre());addEventListener("storage",()=>Theme.peindre());document.addEventListener("visibilitychange",()=>Theme.peindre());setInterval(()=>Theme.peindre(),60000);
