/* L'Agence du Sud : comportements communs du carnet.
   - menu de la souche sur mobile ;
   - barre « Appeler / WhatsApp » cachée tant que la case « Bon pour accord » du haut est visible ;
   - envoi des demandes de rappel sans quitter la page (sans JavaScript, le formulaire part
     quand même vers /api/contact, qui renvoie sur /merci). */
(() => {
  const d = document;

  const stub = d.querySelector('.stub');
  const menu = d.querySelector('.menu-btn');
  if (stub && menu) {
    menu.addEventListener('click', () => {
      const ouvert = stub.classList.toggle('open');
      menu.setAttribute('aria-expanded', String(ouvert));
    });
  }

  const barre = d.querySelector('.callbar');
  const haut = d.querySelector('.hero .accord-box');
  if (barre && haut && 'IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => barre.classList.toggle('is-hidden', e.isIntersecting)).observe(haut);
  }

  const chiffres = (v) => (v || '').replace(/\D/g, '');

  d.querySelectorAll('form[data-rappel]').forEach((form) => {
    const boite = form.closest('.accord-box') || form;
    const erreur = form.querySelector('.form-err');
    const bouton = form.querySelector('button[type="submit"]');
    const merci = boite.querySelector('.done-msg');

    form.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      if (erreur) erreur.textContent = '';
      const donnees = Object.fromEntries(new FormData(form));
      const tel = chiffres(donnees.tel);
      const mail = (donnees.email || '').trim();
      if (tel.length < 10 && !mail) {
        if (erreur) erreur.textContent = 'Il manque un numéro de téléphone complet (10 chiffres).';
        form.querySelector('[name="tel"]')?.focus();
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
        boite.classList.add('is-done');
        form.classList.add('is-done');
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
