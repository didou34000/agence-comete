/* L'Agence du Sud : comportements du style « Vitrine ».
   - menu sur téléphone ;
   - accueil : le site de démo s'écrit au nom que tape le visiteur, et le récit du croquis au site ;
   - vidéos lues seulement quand elles sont visibles ;
   - envoi des demandes de rappel sans quitter la page (sans JavaScript, le formulaire
     part quand même vers /api/contact, qui renvoie sur /merci). */
(() => {
  const d = document;
  const racine = d.documentElement;
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const enPause = () => racine.classList.contains('is-paused');
  if (calme) racine.classList.add('is-paused');

  // Menu
  const nav = d.querySelector('.nav');
  const btnMenu = d.querySelector('.nav-menu');
  btnMenu?.addEventListener('click', () => {
    const ouvert = nav.classList.toggle('ouvert');
    btnMenu.setAttribute('aria-expanded', String(ouvert));
  });

  // Barre d'appel du téléphone : cachée tant que les boutons du haut sont à l'écran
  const barre = d.querySelector('.barre-appel');
  const haut = d.querySelector('.hero .actions, .tete .actions, .tete, #contenu > :first-child');
  if (barre && haut && 'IntersectionObserver' in window) {
    // La barre s'efface aussi devant le formulaire, sinon elle couvre les champs.
    const vus = new Set();
    const guet = new IntersectionObserver((es) => { es.forEach((e) => vus[e.isIntersecting ? 'add' : 'delete'](e.target)); barre.classList.toggle('cachee', vus.size > 0); });
    [haut, d.querySelector('form[data-rappel]')].forEach((e) => e && guet.observe(e));
  }

  // Un seul bouton pause pour tout ce qui bouge tout seul (WCAG 2.2.2)
  const videos = [...d.querySelectorAll('video[data-loop]')];
  d.querySelectorAll('[data-pause]').forEach((btn) => {
    const maj = () => {
      btn.setAttribute('aria-pressed', String(enPause()));
      btn.setAttribute('aria-label', enPause() ? 'Relancer les animations' : 'Mettre les animations en pause');
    };
    btn.addEventListener('click', () => {
      racine.classList.toggle('is-paused');
      maj();
      videos.forEach((v) => (enPause() ? v.pause() : v.play().catch(() => {})));
      d.dispatchEvent(new CustomEvent('pause-change'));
    });
    maj();
  });

  if ('IntersectionObserver' in window) {
    const vues = new IntersectionObserver((entrees) => entrees.forEach((e) => {
      if (e.isIntersecting && !enPause()) e.target.play().catch(() => {});
      else e.target.pause();
    }), { threshold: 0.25 });
    videos.forEach((v) => vues.observe(v));
  }

  // Accueil : la vraie démo du métier choisi, dans les écrans, qu'on peut faire défiler.
  // Les pages de démo sont chargées après la page (elles ne ralentissent pas l'accueil).
  // Sur téléphone, seul l'écran du téléphone est chargé.
  const NOMS = { barbier: "L'Atelier du Barbier", bistrot: 'Le Comptoir du Peyrou', paysagiste: 'Racines & Cie', hotel: 'Hôtel des Cigales', jetski: 'Bluewave', plombier: 'Rouge & Bleu' };
  const METIERS = { barbier: 'un barbier', bistrot: 'un bistrot', paysagiste: 'un paysagiste', hotel: 'un hôtel', jetski: 'une location de jet-ski', plombier: 'un plombier' };
  const LARGEUR = { ordi: 1280, tel: 390 };
  d.querySelectorAll('[data-essai]').forEach((bloc) => {
    const champ = bloc.querySelector('.essai-champ');
    const boutons = [...bloc.querySelectorAll('button[data-m]')];
    const lienDemo = bloc.querySelector('[data-m-lien]');
    const vues = [...bloc.querySelectorAll('.vue[data-ecran]')];
    let metier = 'barbier';
    // Sur téléphone, la démo (une vraie page, avec ses images) ne se charge qu'au premier geste :
    // toucher l'écran, choisir un métier ou taper son nom. Avant, on montre une seule image légère.
    const grandEcran = matchMedia('(min-width: 981px)');
    const jouer = bloc.querySelector('.essai-jouer');
    let actif = grandEcran.matches;
    const nomVoulu = () => champ.value.trim() || NOMS[metier];
    // Remplace le nom du commerce dans le texte de la démo (même site : la page est lisible)
    const renommer = (cadre) => {
      const doc = cadre.contentDocument;
      if (!doc || !doc.body) return;
      const ancien = cadre.dataset.nom;
      const nouveau = nomVoulu();
      if (ancien === nouveau) return;
      // Nom découpé en plusieurs balises (« Racines &amp; <em>Cie</em> ») : on réécrit la balise entière
      // (le nom peut être suivi d'un sous-titre dans la même balise : on ne remplace que les premiers morceaux)
      doc.body.querySelectorAll('a, b, strong, span, p, h1, h2, h3, div').forEach((el) => {
        if (!el.children.length) return;
        let texte = '';
        const morceaux = [];
        for (const n of el.childNodes) {
          texte += n.textContent;
          morceaux.push(n);
          if (n.textContent.trim() === ancien) return; // le nom entier est dans un seul morceau : traité plus bas
          if (texte.trim() === ancien && morceaux.length > 1) {
            morceaux[0].replaceWith(doc.createTextNode(nouveau));
            morceaux.slice(1).forEach((m) => m.remove());
            return;
          }
          if (!ancien.startsWith(texte.trimStart())) return;
        }
      });
      const marche = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT);
      for (let n = marche.nextNode(); n; n = marche.nextNode()) {
        if (n.nodeValue.includes(ancien)) n.nodeValue = n.nodeValue.split(ancien).join(nouveau);
      }
      cadre.dataset.nom = nouveau;
    };
    const ajuster = (vue) => {
      const cadre = vue.querySelector('iframe');
      if (!cadre) return;
      const k = vue.clientWidth / LARGEUR[vue.dataset.ecran];
      cadre.style.transform = `scale(${k})`;
      cadre.style.height = `${vue.clientHeight / k}px`;
    };
    const affiche = (vue) => {
      vue.querySelector('.affiche').src = `/assets/img/vitrine/haut-${metier}-${vue.dataset.ecran === 'ordi' ? 'd' : 'm'}.webp`;
    };
    const charger = (vue) => {
      if (!vue.offsetParent) return; // écran caché (l'ordinateur sur téléphone)
      if (!actif) { affiche(vue); return; }
      let cadre = vue.querySelector('iframe');
      if (!cadre) {
        cadre = d.createElement('iframe');
        cadre.style.width = `${LARGEUR[vue.dataset.ecran]}px`;
        cadre.addEventListener('load', () => {
          cadre.dataset.nom = NOMS[cadre.dataset.m];
          renommer(cadre);
          vue.classList.add('prete');
        });
        vue.append(cadre);
        new ResizeObserver(() => ajuster(vue)).observe(vue);
      }
      if (cadre.dataset.m === metier) return;
      vue.classList.remove('prete');
      cadre.dataset.m = metier;
      cadre.title = `Démo : le site d'${METIERS[metier]}, version ${vue.dataset.ecran === 'ordi' ? 'ordinateur' : 'téléphone'}`;
      cadre.src = `/demos/${metier}`;
      affiche(vue);
      ajuster(vue);
    };
    const tout = () => vues.forEach(charger);
    const activer = () => {
      if (actif) return;
      actif = true;
      if (jouer) jouer.hidden = true;
      tout();
    };
    if (jouer && !actif) {
      jouer.hidden = false;
      jouer.addEventListener('click', activer);
    }
    champ.addEventListener('focus', activer, { once: true });
    boutons.forEach((b) => b.addEventListener('click', () => {
      if (b.dataset.m === metier) return;
      metier = b.dataset.m;
      boutons.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      champ.placeholder = NOMS[metier];
      if (lienDemo) lienDemo.href = `/demos/${metier}`;
      if (actif) tout(); else activer();
    }));
    champ.addEventListener('input', () => vues.forEach((v) => { const c = v.querySelector('iframe'); if (c) renommer(c); }));
    if (d.readyState === 'complete') tout(); else addEventListener('load', tout, { once: true });
    grandEcran.addEventListener('change', () => { if (grandEcran.matches) activer(); else tout(); });
  });

  // Accueil : le récit « du croquis au site », piloté par le défilement
  d.querySelectorAll('[data-recit]').forEach((recit) => {
    if (calme) return;
    recit.classList.add('anime');
    const etapes = [...recit.querySelectorAll('[data-e]')];
    let actuelle = -1;
    let attente = false;
    const maj = () => {
      attente = false;
      const total = Math.max(recit.offsetHeight - innerHeight, 1);
      const p = Math.min(1, Math.max(0, -recit.getBoundingClientRect().top / total));
      recit.style.setProperty('--p', p.toFixed(4));
      const e = p < 0.38 ? 0 : p < 0.64 ? 1 : 2;
      if (e !== actuelle) { actuelle = e; etapes.forEach((li, i) => li.classList.toggle('on', i === e)); }
    };
    addEventListener('scroll', () => { if (!attente) { attente = true; requestAnimationFrame(maj); } }, { passive: true });
    addEventListener('resize', maj);
    maj();
  });

  // Demandes de rappel
  const chiffres = (v) => (v || '').replace(/\D/g, '');
  d.querySelectorAll('form[data-rappel]').forEach((form) => {
    const boite = form.closest('[data-boite]') || form.parentElement;
    const erreur = form.querySelector('.form-err');
    const bouton = form.querySelector('button[type="submit"]');
    const merci = boite.querySelector('.done-msg');
    const champTel = form.querySelector('[name="tel"]');

    form.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      if (erreur) erreur.textContent = '';
      champTel?.removeAttribute('aria-invalid');
      const donnees = Object.fromEntries(new FormData(form));
      if (chiffres(donnees.tel).length < 10 && !(donnees.email || '').trim()) {
        if (erreur) erreur.textContent = 'Il manque un numéro de téléphone complet (10 chiffres).';
        champTel?.setAttribute('aria-invalid', 'true');
        champTel?.focus();
        return;
      }
      bouton?.setAttribute('disabled', '');
      try {
        const r = await fetch(form.action, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ ...donnees, type: 'rappel', page: location.pathname }),
        });
        const res = await r.json().catch(() => ({}));
        if (!r.ok || !res.ok) throw new Error(res.erreur || 'envoi');
        boite.classList.add('envoye');
        if (merci) { merci.setAttribute('tabindex', '-1'); merci.focus(); }
      } catch (e) {
        if (erreur) {
          erreur.textContent = (e && e.message && e.message !== 'envoi')
            ? e.message
            : "L'envoi n'a pas marché. Appelez-moi au 07 67 37 70 14, ou écrivez sur WhatsApp.";
        }
      } finally {
        bouton?.removeAttribute('disabled');
      }
    });
  });
})();
