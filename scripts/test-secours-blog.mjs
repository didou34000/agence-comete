import assert from 'node:assert/strict';
import { verifier } from './secours-blog.mjs';

const bon = { titre: 'Un titre', titreSeo: 'Un titre', description: 'Une description', chapeau: 'Un chapeau.', corps: `<h2>Rendez-vous</h2><p>${'mot '.repeat(700)}<a href="/contact">contact</a></p>` };
const refuse = (change, motif) => assert.match(verifier({ ...bon, ...change }, ['/contact']).join(), motif);
const avec = (html) => ({ corps: bon.corps + html });

assert.deepEqual(verifier(bon, ['/contact']), []);
refuse(avec('<script>alert(1)</script>'), /balise/);
refuse(avec('<p onclick="x()">a</p>'), /balise/);
refuse(avec('<a href="https://ailleurs.fr">a</a>'), /lien inconnu/);
refuse(avec('{{RAPPEL}}'), /caractères/);
refuse(avec('<p>Nous sommes là.</p>'), /expression/);
refuse(avec('<p>Résultat garanti.</p>'), /expression/);
assert.deepEqual(verifier({ ...bon, ...avec('<p>Personne ne peut garantir un résultat.</p>') }, ['/contact']), []);
refuse({ titre: 'a --> b' }, /caractères/);
refuse({ corps: '<p>court</p>' }, /mots/);
refuse({ chapeau: '' }, /vide/);
console.log('secours-blog : ok');
