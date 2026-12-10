/* L'Agence du Sud : comportements du style « Vitrine ».
   - menu sur téléphone ;
   - choix du métier des démos (rotation automatique, pause) ;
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

  // Démos
  const DEMOS = {
    barbier: { nom: "L'Atelier du Barbier", metier: 'barbier', ligne: 'Les prestations, les prix et la prise de rendez-vous.' },
    bistrot: { nom: 'Le Comptoir du Peyrou', metier: 'bistrot', ligne: "La carte du jour, les horaires et la réservation d'une table." },
    hotel: { nom: 'Hôtel des Cigales', metier: 'hôtel', ligne: "Les chambres, les photos et les dates libres d'un coup d'œil." },
    paysagiste: { nom: 'Racines & Cie', metier: 'paysagiste', ligne: 'Les jardins réalisés en images et une demande de devis simple.' },
    jetski: { nom: 'Bluewave', metier: 'location de jet-ski', ligne: 'Les formules, les créneaux et la réservation en ligne.' },
  };
  const ORDRE = Object.keys(DEMOS);

  d.querySelectorAll('[data-switch]').forEach((groupe) => {
    const boutons = [...groupe.querySelectorAll('[data-demo]')];
    const portee = d.querySelector(groupe.dataset.switch) || d;
    let actuel = boutons.find((b) => b.getAttribute('aria-pressed') === 'true')?.dataset.demo || ORDRE[0];
    let minuterie = null;

    const appliquer = (cle) => {
      const demo = DEMOS[cle];
      portee.querySelectorAll('[data-screen]').forEach((img) => {
        img.src = `/assets/img/vitrine/long-${cle}-${img.dataset.screen}.webp`;
        img.alt = `Démo pour un ${demo.metier} : ${demo.nom}, la page d'accueil qui défile`;
      });
      portee.querySelectorAll('[data-cap="nom"]').forEach((n) => { n.textContent = demo.nom; });
      portee.querySelectorAll('[data-cap="ligne"]').forEach((n) => { n.textContent = demo.ligne; });
      portee.querySelectorAll('[data-cap="lien"]').forEach((a) => { a.href = `/demos/${cle}`; });
      boutons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.demo === cle)));
      actuel = cle;
    };
    const choisir = (cle) => {
      if (cle === actuel) return;
      if (d.startViewTransition && !calme) d.startViewTransition(() => appliquer(cle));
      else appliquer(cle);
    };
    const arreter = () => { clearInterval(minuterie); minuterie = null; };
    const demarrer = () => {
      if (calme || enPause() || !('auto' in groupe.dataset)) return;
      arreter();
      minuterie = setInterval(() => choisir(ORDRE[(ORDRE.indexOf(actuel) + 1) % ORDRE.length]), Number(groupe.dataset.auto) || 7000);
    };
    boutons.forEach((b) => b.addEventListener('click', () => { arreter(); choisir(b.dataset.demo); }));
    groupe.addEventListener('pointerenter', arreter);
    d.addEventListener('pause-change', () => (enPause() ? arreter() : demarrer()));
    demarrer();
  });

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
