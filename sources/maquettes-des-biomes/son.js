// MAQUETTES DES BIOMES · 3. LE SON : ce que les maquettes font entendre, en un seul endroit.
// Les règles appellent SON.radeau(k), SON.lotus(n)… plutôt que des notes ; pour changer un son, on ne touche qu'ici.
// (tone, freq et arpeggio viennent de audio.js ; PENTA est la gamme pentatonique sur deux octaves.)
// ---------- les mécaniques pour le plaisir ----------
const PENTA=[0,2,4,7,9,12,14,16,19,21];
const SON={
  radeau:k=>tone(freq(PENTA[k%7]),.06,1.2,"triangle"),                    // un radeau s'arrête et devient îlot
  lotus:gen=>tone(freq(PENTA[Math.min(PENTA.length-1,gen+2)]),.08,1.6,"sine"), // une bulle fait s'ouvrir un Lotus (plus haut à chaque relais)
  chaine:()=>arpeggio([0,4,7,12,16]),                                        // une longue chaîne de bulles
  planter:k=>tone(freq(k==="lotus"?7:4),.05,.8,"sine"),                      // poser ou retirer un Roseau, un Lotus
  flamme:cols=>arpeggio(cols.map(k=>FLAME[k][2]+7)),                         // la Flammèche change de couleurs (une note par matière)
  accord:()=>arpeggio([-5,0,4,7]),                                           // les évents respirent ensemble
};
SON.fonte=k=>tone(freq(PENTA[(k*3)%PENTA.length]+12),.05,1.8,"sine");   // une fleur de givre fond au matin
SON.graine=()=>arpeggio([0,7,12,16,19]);                                  // une graine ancienne sort du gel
