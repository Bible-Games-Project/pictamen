// Bible phrases shown to players (Spanish, user-facing content).
// Short, drawable wording based on public-domain Spanish translations.
// `tag` groups similar phrases so distractors are plausible, not trivially wrong.

export type PhraseTag =
  | 'creation'
  | 'sky'
  | 'light'
  | 'fire'
  | 'water'
  | 'animals'
  | 'food'
  | 'plants'
  | 'buildings'
  | 'objects'
  | 'people';

export interface Phrase {
  id: number;
  text: string;
  ref: string;
  tag: PhraseTag;
}

const raw: [string, string, PhraseTag][] = [
  ['En el principio creó Dios los cielos y la tierra', 'Gn 1:1', 'creation'],
  ['Sea la luz; y fue la luz', 'Gn 1:3', 'light'],
  ['Dios descansó el séptimo día', 'Gn 2:2', 'creation'],
  ['Adán puso nombre a todos los animales', 'Gn 2:20', 'animals'],
  ['La serpiente era astuta', 'Gn 3:1', 'animals'],
  ['La mujer tomó del fruto y comió', 'Gn 3:6', 'food'],
  ['Hazte un arca de madera', 'Gn 6:14', 'water'],
  ['Los animales entraron de dos en dos al arca', 'Gn 7:9', 'animals'],
  ['La paloma volvió con una hoja de olivo en el pico', 'Gn 8:11', 'animals'],
  ['Mi arco he puesto en las nubes', 'Gn 9:13', 'sky'],
  ['Noé plantó una viña', 'Gn 9:20', 'plants'],
  ['Una torre cuya cúspide llegue al cielo', 'Gn 11:4', 'buildings'],
  ['Mira ahora los cielos y cuenta las estrellas', 'Gn 15:5', 'sky'],
  ['Una escalera apoyada en tierra que llegaba al cielo', 'Gn 28:12', 'sky'],
  ['Le hizo una túnica de diversos colores', 'Gn 37:3', 'objects'],
  ['Siete vacas gordas y siete vacas flacas', 'Gn 41:2-3', 'animals'],
  ['La zarza ardía en fuego y no se consumía', 'Éx 3:2', 'fire'],
  ['Una tierra que fluye leche y miel', 'Éx 3:8', 'food'],
  ['Las aguas del mar fueron divididas', 'Éx 14:21', 'water'],
  ['Es el pan que el Señor os da para comer', 'Éx 16:15', 'food'],
  ['Golpearás la peña y saldrá de ella agua', 'Éx 17:6', 'water'],
  ['La vara de Aarón había florecido', 'Nm 17:8', 'plants'],
  ['La asna vio al ángel parado en el camino', 'Nm 22:23', 'animals'],
  ['El pueblo gritó y el muro se derrumbó', 'Jos 6:20', 'buildings'],
  ['Sol, detente; y tú, luna', 'Jos 10:12', 'sky'],
  ['Puso un vellón de lana en la era', 'Jue 6:37', 'objects'],
  ['Un león joven vino rugiendo a su encuentro', 'Jue 14:5', 'animals'],
  ['Rut espigaba en el campo tras los segadores', 'Rt 2:3', 'plants'],
  ['David tomó una piedra y la tiró con la honda', '1 S 17:49', 'objects'],
  ['Salomón edificó la casa y la terminó', '1 R 6:14', 'buildings'],
  ['Los cuervos le traían pan y carne', '1 R 17:6', 'animals'],
  ['Un carro de fuego con caballos de fuego', '2 R 2:11', 'fire'],
  ['Será como árbol plantado junto a corrientes de aguas', 'Sal 1:3', 'plants'],
  ['El Señor es mi pastor; nada me faltará', 'Sal 23:1', 'animals'],
  ['Lámpara es a mis pies tu palabra', 'Sal 119:105', 'light'],
  ['Ve a la hormiga, oh perezoso', 'Pr 6:6', 'animals'],
  ['El lobo habitará con el cordero', 'Is 11:6', 'animals'],
  ['Levantarán alas como las águilas', 'Is 40:31', 'animals'],
  ['Dios cerró la boca de los leones', 'Dn 6:22', 'animals'],
  ['Un gran pez se tragó a Jonás', 'Jon 1:17', 'water'],
  ['La estrella iba delante de ellos', 'Mt 2:9', 'sky'],
  ['Lo acostó en un pesebre', 'Lc 2:7', 'objects'],
  ['El Espíritu descendió como paloma', 'Mt 3:16', 'animals'],
  ['Venid en pos de mí y os haré pescadores de hombres', 'Mt 4:19', 'water'],
  ['Vosotros sois la sal de la tierra', 'Mt 5:13', 'food'],
  ['Vosotros sois la luz del mundo', 'Mt 5:14', 'light'],
  ['Una ciudad asentada sobre un monte no se puede esconder', 'Mt 5:14', 'buildings'],
  ['Nadie enciende una luz y la pone debajo de un cajón', 'Mt 5:15', 'light'],
  ['Mirad las aves del cielo', 'Mt 6:26', 'animals'],
  ['Considerad los lirios del campo, cómo crecen', 'Mt 6:28', 'plants'],
  ['Edificó su casa sobre la roca', 'Mt 7:24', 'buildings'],
  ['El grano de mostaza se hace árbol', 'Mt 13:31-32', 'plants'],
  ['Cinco panes y dos peces', 'Mt 14:17', 'food'],
  ['Jesús vino a ellos andando sobre el mar', 'Mt 14:25', 'water'],
  ['Más fácil es pasar un camello por el ojo de una aguja', 'Mt 19:24', 'animals'],
  ['Diez vírgenes tomaron sus lámparas', 'Mt 25:1', 'light'],
  ['Y en seguida cantó el gallo', 'Mt 26:74', 'animals'],
  ['Le pusieron una corona tejida de espinas', 'Mt 27:29', 'objects'],
  ['Reprendió al viento y se hizo grande bonanza', 'Mc 4:39', 'water'],
  ['Le vendó las heridas echándoles aceite y vino', 'Lc 10:34', 'people'],
  ['Dejó las noventa y nueve y fue tras la oveja perdida', 'Lc 15:4', 'animals'],
  ['Barre la casa y busca la moneda con cuidado', 'Lc 15:8', 'objects'],
  ['Lo envió a su campo para que apacentase cerdos', 'Lc 15:15', 'animals'],
  ['Zaqueo subió a un árbol para verle', 'Lc 19:4', 'plants'],
  ['El agua hecha vino', 'Jn 2:9', 'food'],
  ['Jesús, cansado del camino, se sentó junto al pozo', 'Jn 4:6', 'water'],
  ['Yo soy el pan de vida', 'Jn 6:35', 'food'],
  ['Lázaro, ven fuera', 'Jn 11:43', 'people'],
  ['Jesús montó sobre un asnillo', 'Jn 12:14', 'animals'],
  ['Yo soy la vid, vosotros los pámpanos', 'Jn 15:5', 'plants'],
  ['La piedra había sido quitada del sepulcro', 'Jn 20:1', 'objects'],
  ['Echad la red a la derecha de la barca', 'Jn 21:6', 'water'],
  ['Lenguas como de fuego se posaron sobre cada uno', 'Hch 2:3', 'fire'],
  ['Sacudió la víbora en el fuego', 'Hch 28:5', 'fire'],
];

export const PHRASES: Phrase[] = raw.map(([text, ref, tag], id) => ({ id, text, ref, tag }));
