// The photographs of the Blue Nile (Abay) in Ethiopia, one for each kind of page. Every one is free to use;
// most ask for the photographer and the licence to be named, so both are shown and linked beside the picture.

export interface Photo {
  /** Files in public/nile: <file>.webp, 1920 pixels wide, and <file>-1280.webp. */
  file: string
  what: string
  by: string
  /** The page the photograph came from. */
  source: string
  licence: string
  licenceUrl: string
  /** Which part stays in view when the frame crops it: a whole screen, a short band, and a narrow screen. */
  screen: string
  band: string
  narrow: string
}

const commons = (name: string) => `https://commons.wikimedia.org/wiki/File:${name}`

const CC_BY_2 = { licence: 'CC BY 2.0', licenceUrl: 'https://creativecommons.org/licenses/by/2.0/' }
const CC_BY_25 = { licence: 'CC BY 2.5', licenceUrl: 'https://creativecommons.org/licenses/by/2.5/' }
const CC_BY_SA_4 = { licence: 'CC BY-SA 4.0', licenceUrl: 'https://creativecommons.org/licenses/by-sa/4.0/' }
const CC0 = { licence: 'CC0', licenceUrl: 'https://creativecommons.org/publicdomain/zero/1.0/' }
const FREE_ART = { licence: 'Free Art License', licenceUrl: 'https://artlibre.org/licence/lal/en/' }

export const PHOTOS = {
  today: {
    file: 'nile-29',
    what: 'The Blue Nile Falls in the dry season, with a rainbow',
    by: 'A.Savin',
    source: commons('ET_Bahir_Dar_asv2018-02_img17_Tis_Issat.jpg'),
    ...FREE_ART,
    screen: '50% 100%',
    band: '50% 46%',
    narrow: '66% 50%',
  },
  month: {
    file: 'nile-23',
    what: 'The Blue Nile winding out of Bahir Dar',
    by: 'A.Savin',
    source: commons('ET_Bahir_Dar_asv2018-02_img32_view_from_Bezawit.jpg'),
    ...FREE_ART,
    screen: '50% 80%',
    band: '50% 62%',
    narrow: '40% 50%',
  },
  observance: {
    file: 'nile-20',
    what: 'The Blue Nile below green cliffs, near Bahir Dar',
    by: 'Giustino',
    source: commons('Blue_Nile_near_Bahar_Dar.jpg'),
    ...CC_BY_2,
    screen: '50% 100%',
    band: '50% 72%',
    narrow: '45% 50%',
  },
  feasts: {
    file: 'nile-27',
    what: 'The Blue Nile Falls in the rainy season',
    by: 'Nina R',
    source: commons('Blue_Nile_Falls,_Ethiopia_(51624069297).jpg'),
    ...CC_BY_2,
    screen: '50% 30%',
    band: '50% 26%',
    narrow: '62% 50%',
  },
  lessons: {
    file: 'nile-25',
    what: 'The Blue Nile Gorge and its two bridges, near Goha Tsion',
    by: 'rosemania',
    source: commons('Bridges_across_the_Blue_Nile_Gorge.jpg'),
    ...CC_BY_SA_4,
    screen: '50% 60%',
    band: '50% 56%',
    narrow: '62% 50%',
  },
  lesson: {
    file: 'nile-21',
    what: 'Where the Blue Nile begins, leaving Lake Tana',
    by: 'Ondřej Žváček',
    source: commons('Blue_Nile.jpg'),
    ...CC_BY_25,
    screen: '50% 70%',
    band: '50% 42%',
    narrow: '28% 50%',
  },
  bahireHasab: {
    file: 'nile-22',
    what: 'The Blue Nile at Bahir Dar',
    by: 'O.Mustafin',
    source: commons('Bahir_Dar_3.jpg'),
    ...CC0,
    screen: '50% 60%',
    band: '50% 42%',
    narrow: '55% 50%',
  },
  about: {
    file: 'nile-24',
    what: 'The Blue Nile with Bahir Dar and Lake Tana behind',
    by: 'Geertchaos',
    source: commons('Blue_Nile_Bahir_Dar.jpg'),
    ...CC_BY_SA_4,
    screen: '50% 100%',
    band: '50% 72%',
    narrow: '38% 50%',
  },
} satisfies Record<string, Photo>
