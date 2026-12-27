import type { ImageMetadata } from 'astro';
import type { Person } from '../stage/state';

export interface Photo { file: string; of: string; author: string; licence: string; licenceHref: string; href: string }

const BY_SA_4 = { licence: 'CC BY-SA 4.0', licenceHref: 'https://creativecommons.org/licenses/by-sa/4.0/' };
const commons = (name: string) => `https://commons.wikimedia.org/wiki/File:${name}`;

/** Every photo is cropped from Wikimedia Commons. People without one have no freely licensed portrait there. */
export const PHOTOS: Partial<Record<Person, Photo[]>> = {
  stallman: [{ file: 'stallman', of: 'Richard Stallman', author: 'Patafisik', ...BY_SA_4, href: commons('Richard_Stallman_Bologna_2024_abc1_(3x4,_rule_of_thirdscropped).jpg') }],
  torvalds: [{ file: 'torvalds', of: 'Linus Torvalds', author: 'Krd, Von Sprat', ...BY_SA_4, href: commons('LinuxCon_Europe_Linus_Torvalds_03_(cropped).jpg') }],
  unix: [
    { file: 'thompson', of: 'Ken Thompson', author: 'A.C.Diller', ...BY_SA_4, href: commons('Ken_Thompson,_2019.jpg') },
    { file: 'ritchie', of: 'Dennis Ritchie', author: 'Denise Panyik-Dale', licence: 'CC BY 2.0', licenceHref: 'https://creativecommons.org/licenses/by/2.0/', href: commons('Dennis_Ritchie_2011.jpg') },
  ],
  tanenbaum: [{ file: 'tanenbaum', of: 'Andrew Tanenbaum', author: 'Jantangring', ...BY_SA_4, href: commons('Andrew_S._Tanenbaum_2012.jpg') }],
  fox: [{ file: 'fox', of: 'Brian Fox', author: 'Lissa Liggett', licence: 'CC BY 3.0', licenceHref: 'https://creativecommons.org/licenses/by/3.0/', href: commons('BrianJFox.png') }],
  murdock: [{ file: 'murdock', of: 'Ian Murdock', author: 'Ilya Schurov, Computerra Weekly', licence: 'CC BY-SA 2.0', licenceHref: 'https://creativecommons.org/licenses/by-sa/2.0/', href: commons('IanMurdock_(cropped).jpg') }],
  ewing: [{ file: 'ewing', of: 'Larry Ewing', author: 'Sebastian Lammermann', licence: 'CC BY-SA 2.5', licenceHref: 'https://creativecommons.org/licenses/by-sa/2.5/', href: commons('Larry_ewing_linuxtag2007_berlin.jpg') }],
};

const files = import.meta.glob<ImageMetadata>('../assets/people/*.webp', { eager: true, import: 'default' });
export const photoFile = (photo: Photo): ImageMetadata => files[`../assets/people/${photo.file}.webp`]!;
