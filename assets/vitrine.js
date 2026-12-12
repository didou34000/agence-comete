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
    new IntersectionObserver(([e]) => barre.classList.toggle('cachee', e.isIntersecting)).observe(haut);
  }

  // Changer ce qu'affichent les écrans dessinés : fondu des écrans seulement
  const changerEcran = (maj) => {
    if (!d.startViewTransition || calme) { maj(); return; }
    racine.classList.add('vt-ecran');
    d.startViewTransition(maj).finished.finally(() => racine.classList.remove('vt-ecran'));
  };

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

  // Accueil : le site de démo s'écrit au nom du visiteur (rien n'est envoyé)
  const SITES = {
    barbier: { nom: "L'Atelier du Barbier", lieu: 'Barbier · Montpellier', ligne: "Coupe, barbe et rasage à l'ancienne. Sans rendez-vous le samedi.", btn: 'Prendre rendez-vous', h: 'Mar–sam, 9 h–19 h', a: 'Centre de Montpellier', hauteur: 617 },
    bistrot: { nom: 'Le Comptoir du Peyrou', lieu: 'Bistrot · Montpellier', ligne: 'La cuisine du marché, tous les jours, midi et soir.', btn: 'Réserver une table', h: 'Lun–sam, 12 h–14 h 30', a: 'Près du Peyrou', hauteur: 603 },
    paysagiste: { nom: 'Racines & Cie', lieu: 'Paysagiste · Montpellier', ligne: 'Création et entretien de jardins au nord de Montpellier.', btn: 'Demander un devis', h: 'Lun–ven, 8 h–18 h', a: 'Montpellier et alentours', hauteur: 600 },
    hotel: { nom: 'Hôtel des Cigales', lieu: 'Hôtel · Sète', ligne: "Des chambres face à l'étang, petit-déjeuner maison.", btn: 'Voir les dates libres', h: 'Accueil 7 h–22 h', a: 'Sète', hauteur: 600 },
    jetski: { nom: 'Bluewave', lieu: 'Location de jet-ski · Palavas', ligne: 'Balades de 30 min à 2 h, avec ou sans permis.', btn: 'Réserver un créneau', h: "D'avril à octobre", a: 'Port de Palavas', hauteur: 600 },
  };
  d.querySelectorAll('[data-essai]').forEach((bloc) => {
    const champ = bloc.querySelector('.essai-champ');
    const boutons = [...bloc.querySelectorAll('button[data-m]')];
    const minis = [...bloc.querySelectorAll('.mini')];
    const lienDemo = bloc.querySelector('[data-m-lien]');
    let metier = 'barbier';
    let touche = calme;
    let demoFaite = false;
    const nom = () => champ.value.trim() || SITES[metier].nom;
    const remplir = (cle, texte) => minis.forEach((m) => m.querySelectorAll(`[data-m-${cle}]`).forEach((n) => { n.textContent = texte; }));
    const ecrireNom = () => remplir('nom', nom());
    const appliquer = () => {
      const s = SITES[metier];
      minis.forEach((m) => {
        m.dataset.m = metier;
        const img = m.querySelector('[data-m-photo]');
        const base = `/assets/img/demos/${metier}/hero-`;
        img.src = `${base}900.webp`;
        if (img.srcset) img.srcset = `${base}900.webp 900w, ${base}1800.webp 1800w`;
        img.height = s.hauteur;
      });
      ['lieu', 'ligne', 'btn', 'h', 'a'].forEach((c) => remplir(c, s[c]));
      ecrireNom();
      champ.placeholder = s.nom;
      if (lienDemo) lienDemo.href = `/demos/${metier}`;
      boutons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.m === metier)));
    };
    const arreterDemo = () => { touche = true; };
    champ.addEventListener('input', () => { arreterDemo(); ecrireNom(); });
    champ.addEventListener('focus', () => { if (demoFaite && !touche) champ.select(); arreterDemo(); });
    boutons.forEach((b) => b.addEventListener('click', () => {
      arreterDemo();
      if (b.dataset.m === metier) return;
      metier = b.dataset.m;
      changerEcran(appliquer);
    }));
    // Une seule démonstration au chargement : un nom s'écrit tout seul dans le champ et dans le site.
    const tape = (texte, i = 0) => {
      if (touche) return;
      champ.value = texte.slice(0, i);
      ecrireNom();
      if (i < texte.length) setTimeout(() => tape(texte, i + 1), 70);
      else demoFaite = true;
    };
    if (!touche) setTimeout(() => { if (!touche && scrollY < innerHeight) tape('Le Salon de Karim'); }, 1200);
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
