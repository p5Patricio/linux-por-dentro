import type { EventId, Person } from '../stage/state';

/** A statement on the page that needs backing. */
export type Claim = `history.${EventId}` | `people.${Person}` | 'pieces' | 'mix' | 'laptop' | 'server' | 'size' | 'end';

export interface Source {
  /** Who wrote it. Left out when the publisher is the author. */
  author?: string;
  title: string;
  publisher: string;
  year?: number;
  href: string;
  claims: Claim[];
  /** What this source confirms. */
  confirms: { es: string; en: string };
}

/** Day on which the facts were checked against these sources. */
export const CHECKED = '2026-12-27';

const LISTED: Source[] = [
  {
    title: 'History of Unix', publisher: 'Wikipedia', href: 'https://en.wikipedia.org/wiki/History_of_Unix',
    claims: ['history.unix', 'people.unix'],
    confirms: { es: 'Origen de Unix en los laboratorios Bell, en 1969.', en: 'Unix starting at Bell Labs in 1969.' },
  },
  {
    title: 'GNU Project', publisher: 'Wikipedia', href: 'https://en.wikipedia.org/wiki/GNU_Project',
    claims: ['history.gnu', 'people.stallman'],
    confirms: { es: 'Anuncio de GNU el 27 de septiembre de 1983.', en: 'GNU being announced on 27 September 1983.' },
  },
  {
    title: 'GNU Emacs', publisher: 'Wikipedia', href: 'https://en.wikipedia.org/wiki/GNU_Emacs',
    claims: ['history.emacs', 'people.stallman'],
    confirms: { es: 'Primera versión pública de GNU Emacs, en marzo de 1985.', en: 'The first public release of GNU Emacs, in March 1985.' },
  },
  {
    title: 'Free Software Foundation', publisher: 'Wikipedia', href: 'https://en.wikipedia.org/wiki/Free_Software_Foundation',
    claims: ['history.emacs'],
    confirms: { es: 'Fundación de la FSF, en octubre de 1985.', en: 'The FSF being founded in October 1985.' },
  },
  {
    title: 'GCC Releases', publisher: 'GNU Project', href: 'https://gcc.gnu.org/releases.html',
    claims: ['history.gcc'],
    confirms: { es: 'Versiones de GCC publicadas en 1987.', en: 'GCC versions released in 1987.' },
  },
  {
    title: 'Contributors to GCC', publisher: 'GNU Project', href: 'https://gcc.gnu.org/onlinedocs/gcc/Contributors.html',
    claims: ['people.stallman'],
    confirms: { es: 'Richard Stallman escribió el GCC original.', en: 'Richard Stallman writing the original GCC.' },
  },
  {
    title: 'Bash (Unix shell)', publisher: 'Wikipedia', href: 'https://en.wikipedia.org/wiki/Bash_(Unix_shell)',
    claims: ['history.bash', 'people.fox'],
    confirms: { es: 'Bash, de Brian Fox, en junio de 1989, y el trabajo de Chet Ramey.', en: 'Bash, by Brian Fox, in June 1989, and Chet Ramey’s work on it.' },
  },
  {
    title: 'GNU General Public License', publisher: 'Wikipedia', href: 'https://en.wikipedia.org/wiki/GNU_General_Public_License',
    claims: ['history.bash', 'people.stallman'],
    confirms: { es: 'Primera versión de la GPL, en febrero de 1989.', en: 'The first version of the GPL, in February 1989.' },
  },
  {
    title: 'GNU Hurd', publisher: 'Wikipedia', href: 'https://en.wikipedia.org/wiki/GNU_Hurd',
    claims: ['history.gap', 'mix'],
    confirms: { es: 'Inicio de Hurd en 1990 y su diseño como varios servidores.', en: 'The Hurd starting in 1990, designed as several servers.' },
  },
  {
    author: 'Richard Stallman', title: 'Linux and the GNU System', publisher: 'GNU Project', href: 'https://www.gnu.org/gnu/linux-and-gnu.html',
    claims: ['history.gap', 'mix'],
    confirms: { es: 'A GNU le faltaba el núcleo, y por qué la FSF pide decir “GNU/Linux”.', en: 'GNU lacking its kernel, and why the FSF asks for “GNU/Linux”.' },
  },
  {
    author: 'Linus Torvalds et al.', title: 'LINUX’s History', publisher: 'comp.os.minix / Carnegie Mellon University', year: 1991, href: 'https://www.cs.cmu.edu/~awb/linux.history.html',
    claims: ['history.linux', 'people.torvalds', 'people.tanenbaum'],
    confirms: { es: 'Mensaje original del 25 de agosto de 1991, con la cita textual.', en: 'The original message of 25 August 1991, with the exact quote.' },
  },
  {
    author: 'Linus Torvalds', title: 'Notes for linux release 0.01', publisher: 'kernel.org', year: 1991, href: 'https://mirrors.edge.kernel.org/pub/linux/kernel/Historic/old-versions/RELNOTES-0.01',
    claims: ['history.linux', 'history.gpl'],
    confirms: { es: 'La primera versión, su licencia y las piezas de GNU que necesitaba.', en: 'The first version, its licence and the GNU pieces it needed.' },
  },
  {
    title: 'History of Linux', publisher: 'Wikipedia', href: 'https://en.wikipedia.org/wiki/History_of_Linux',
    claims: ['history.linux', 'history.gpl'],
    confirms: { es: 'Publicación de la versión 0.01 en septiembre de 1991 y paso a la GPL en 1992.', en: 'Version 0.01 being released in September 1991 and the move to the GPL in 1992.' },
  },
  {
    author: 'Linus Torvalds', title: 'RELEASE NOTES FOR LINUX v0.12', publisher: 'kernel.org', year: 1992, href: 'https://mirrors.edge.kernel.org/pub/linux/kernel/Historic/old-versions/RELNOTES-0.12',
    claims: ['history.gpl'],
    confirms: { es: 'Torvalds anuncia el cambio a la licencia de GNU.', en: 'Torvalds announcing the change to the GNU licence.' },
  },
  {
    title: 'Slackware', publisher: 'Wikipedia', href: 'https://en.wikipedia.org/wiki/Slackware',
    claims: ['history.distros'],
    confirms: { es: 'Slackware 1.0, en julio de 1993.', en: 'Slackware 1.0, in July 1993.' },
  },
  {
    title: 'A Brief History of Debian', publisher: 'Debian', href: 'https://www.debian.org/doc/manuals/project-history/intro.en.html',
    claims: ['history.distros', 'people.murdock'],
    confirms: { es: 'Ian Murdock funda Debian el 16 de agosto de 1993.', en: 'Ian Murdock founding Debian on 16 August 1993.' },
  },
  {
    title: 'Index of /pub/linux/kernel/v1.0', publisher: 'kernel.org', year: 1994, href: 'https://mirrors.edge.kernel.org/pub/linux/kernel/v1.0/',
    claims: ['history.one'],
    confirms: { es: 'Archivos de Linux 1.0, con fecha de marzo de 1994.', en: 'The Linux 1.0 files, dated March 1994.' },
  },
  {
    author: 'Scott Chacon, Ben Straub', title: 'A Short History of Git', publisher: 'Pro Git', href: 'https://git-scm.com/book/en/v2/Getting-Started-A-Short-History-of-Git',
    claims: ['history.git', 'people.torvalds'],
    confirms: { es: 'La ruptura con BitKeeper y el nacimiento de Git, en 2005.', en: 'The break with BitKeeper and the birth of Git, in 2005.' },
  },
  {
    title: 'Announcing the Android 1.0 SDK, release 1', publisher: 'Android Developers Blog', year: 2008, href: 'https://android-developers.googleblog.com/2008/09/announcing-android-10-sdk-release-1.html',
    claims: ['history.android'],
    confirms: { es: 'El T-Mobile G1, primer teléfono con Android.', en: 'The T-Mobile G1, the first Android phone.' },
  },
  {
    title: 'Bionic', publisher: 'Android Open Source Project', href: 'https://android.googlesource.com/platform/bionic/+/HEAD/README.md',
    claims: ['history.android', 'mix'],
    confirms: { es: 'Android usa su propia biblioteca de C.', en: 'Android using its own C library.' },
  },
  {
    title: 'TOP500', publisher: 'Wikipedia', href: 'https://en.wikipedia.org/wiki/TOP500',
    claims: ['history.top500', 'end'],
    confirms: { es: 'Todas las máquinas de la lista usan núcleo Linux desde noviembre de 2017.', en: 'Every machine on the list running the Linux kernel since November 2017.' },
  },
  {
    title: 'Linux kernel 7.4 is released', publisher: 'heise online', year: 2026, href: 'https://www.heise.de/en/news/Linux-kernel-7-4-is-released-11567887.html',
    claims: ['history.today'],
    confirms: { es: 'Publicación de Linux 7.4, en diciembre de 2026.', en: 'Linux 7.4 being released in December 2026.' },
  },
  {
    author: 'Michael Larabel', title: 'Linux 7.4 Merge Window Saw Nearly 20k Commits, Source Tree Approaching 42 Million Lines', publisher: 'Phoronix', year: 2026, href: 'https://www.phoronix.com/news/Linux-7.4-Merge-Window',
    claims: ['history.today', 'size'],
    confirms: { es: '41,605,120 líneas, contadas en la versión preliminar 7.4-rc1.', en: '41,605,120 lines, counted at the 7.4-rc1 preview.' },
  },
  {
    title: 'GNU Core Utilities', publisher: 'Wikipedia', href: 'https://en.wikipedia.org/wiki/GNU_Core_Utilities',
    claims: ['pieces', 'people.mackenzie'],
    confirms: { es: 'Las colecciones de David MacKenzie (1990 y 1991) y su unión en Coreutils.', en: 'David MacKenzie’s collections (1990 and 1991) and their merger into Coreutils.' },
  },
  {
    title: 'News about Debian GNU/Hurd', publisher: 'Debian', year: 2025, href: 'https://www.debian.org/ports/hurd/hurd-news',
    claims: ['mix'],
    confirms: { es: 'Debian GNU/Hurd existe y se puede instalar.', en: 'Debian GNU/Hurd existing and being installable.' },
  },
  {
    title: 'About Alpine Linux', publisher: 'Alpine Linux', href: 'https://www.alpinelinux.org/about/',
    claims: ['mix'],
    confirms: { es: 'Alpine se basa en musl y BusyBox.', en: 'Alpine being based on musl and BusyBox.' },
  },
  {
    title: 'Introduction to musl', publisher: 'musl libc', href: 'https://musl.libc.org/about.html',
    claims: ['mix'],
    confirms: { es: 'musl se construye sobre las llamadas al sistema de Linux.', en: 'musl being built on the Linux system calls.' },
  },
  {
    title: 'Usage statistics of Linux for websites', publisher: 'W3Techs', year: 2026, href: 'https://w3techs.com/technologies/details/os-linux',
    claims: ['server', 'end'],
    confirms: { es: 'Linux en el 65.1 % de los sitios cuyo sistema se conoce, el 27 de diciembre de 2026.', en: 'Linux on 65.1% of the sites whose system is known, on 27 December 2026.' },
  },
  {
    title: 'Beginner’s Guide', publisher: 'nginx', href: 'https://nginx.org/en/docs/beginners_guide.html',
    claims: ['server'],
    confirms: { es: 'nginx reparte las peticiones entre pocos procesos.', en: 'nginx sharing requests among a few processes.' },
  },
  {
    title: 'epoll(7)', publisher: 'Linux man-pages', href: 'https://man7.org/linux/man-pages/man7/epoll.7.html',
    claims: ['server'],
    confirms: { es: 'El aviso de qué conexiones están listas.', en: 'The notice of which connections are ready.' },
  },
  {
    title: 'namespaces(7)', publisher: 'Linux man-pages', href: 'https://man7.org/linux/man-pages/man7/namespaces.7.html',
    claims: ['server'],
    confirms: { es: 'Cómo aísla Linux los contenedores.', en: 'How Linux isolates containers.' },
  },
  {
    title: 'cgroups(7)', publisher: 'Linux man-pages', href: 'https://man7.org/linux/man-pages/man7/cgroups.7.html',
    claims: ['server'],
    confirms: { es: 'Los límites de procesador y memoria.', en: 'The processor and memory limits.' },
  },
  {
    title: 'systemd.service(5)', publisher: 'Linux man-pages', href: 'https://man7.org/linux/man-pages/man5/systemd.service.5.html',
    claims: ['server'],
    confirms: { es: 'El reinicio automático de un servicio.', en: 'The automatic restart of a service.' },
  },
  {
    title: 'Linux Input Subsystem', publisher: 'kernel.org', href: 'https://www.kernel.org/doc/html/latest/input/input.html',
    claims: ['laptop'],
    confirms: { es: 'Cómo se convierte una tecla en un evento.', en: 'How a key becomes an event.' },
  },
  {
    title: 'Memory Management Concepts', publisher: 'kernel.org', href: 'https://www.kernel.org/doc/html/latest/admin-guide/mm/concepts.html',
    claims: ['laptop'],
    confirms: { es: 'La copia en memoria de los archivos leídos.', en: 'The in-memory copy of files that were read.' },
  },
  {
    title: 'NAPI', publisher: 'kernel.org', href: 'https://www.kernel.org/doc/html/latest/networking/napi.html',
    claims: ['laptop', 'server'],
    confirms: { es: 'La tarjeta de red avisa al núcleo cuando llega algo.', en: 'The network card telling the kernel that something arrived.' },
  },
  {
    title: 'System Sleep States', publisher: 'kernel.org', href: 'https://www.kernel.org/doc/html/latest/admin-guide/pm/sleep-states.html',
    claims: ['laptop'],
    confirms: { es: 'Al suspender, la memoria conserva su contenido.', en: 'Memory keeping its contents during suspend.' },
  },
  {
    title: 'Tanenbaum–Torvalds debate', publisher: 'Wikipedia', href: 'https://en.wikipedia.org/wiki/Tanenbaum%E2%80%93Torvalds_debate',
    claims: ['people.tanenbaum'],
    confirms: { es: 'La discusión pública sobre el diseño del núcleo.', en: 'The public argument over kernel design.' },
  },
  {
    title: 'Roland McGrath bows out as glibc maintainer', publisher: 'LWN.net', year: 2017, href: 'https://lwn.net/Articles/727383/',
    claims: ['people.mcgrath'],
    confirms: { es: 'Treinta años de Roland McGrath en glibc, desde 1987.', en: 'Roland McGrath’s thirty years on glibc, from 1987.' },
  },
  {
    author: 'Anika Kehrer', title: 'First Driver for USB 3.0', publisher: 'Linux Magazine', year: 2009, href: 'https://www.linux-magazine.com/Online/News/First-Driver-for-USB-3.0',
    claims: ['people.sharp'],
    confirms: { es: 'Linux, primer sistema con soporte para USB 3.0.', en: 'Linux as the first system to support USB 3.0.' },
  },
  {
    title: 'Tux (mascot)', publisher: 'Wikipedia', href: 'https://en.wikipedia.org/wiki/Tux_(mascot)',
    claims: ['history.tux', 'people.ewing'],
    confirms: { es: 'Larry Ewing dibujó a Tux en 1996 con GIMP.', en: 'Larry Ewing drawing Tux in 1996 with GIMP.' },
  },
  {
    author: 'Neil Bothwick', title: 'Inside the Linux kernel 3.0', publisher: 'TechRadar', year: 2011, href: 'https://www.techradar.com/news/software/operating-systems/inside-the-linux-kernel-3-0-1035353',
    claims: ['history.linux', 'history.one', 'size'],
    confirms: { es: 'Líneas de código de las versiones 0.01 a 3.0.', en: 'Line counts for versions 0.01 to 3.0.' },
  },
  {
    title: '2020 Linux Kernel History Report', publisher: 'The Linux Foundation', year: 2020, href: 'https://www.linuxfoundation.org/hubfs/Reports/2020_kernel_history_report_082720.pdf',
    claims: ['size'],
    confirms: { es: 'Líneas de código de la versión 5.8.', en: 'The line count for version 5.8.' },
  },
  {
    title: 'Ingenuity (helicopter)', publisher: 'Wikipedia', href: 'https://en.wikipedia.org/wiki/Ingenuity_(helicopter)',
    claims: ['end'],
    confirms: { es: 'El helicóptero Ingenuity usaba Linux.', en: 'The Ingenuity helicopter running Linux.' },
  },
];

/** Groups of the list at the end of the page. */
export const SOURCE_GROUPS = ['history', 'system', 'machines', 'people', 'today'] as const;
export type SourceGroup = (typeof SOURCE_GROUPS)[number];

/** A source belongs with the first statement it backs. */
export function groupOf({ claims }: Source): SourceGroup {
  const claim = claims[0]!;
  if (claim.startsWith('history.')) return 'history';
  if (claim.startsWith('people.')) return 'people';
  if (claim === 'laptop' || claim === 'server') return 'machines';
  return claim === 'end' ? 'today' : 'system';
}

/** In citation order, group by group: the number shown on the page is the position in this list. */
export const SOURCES: Source[] = SOURCE_GROUPS.flatMap((group) => LISTED.filter((s) => groupOf(s) === group));

/** Citation numbers, starting at 1, for a statement on the page. */
export const citesFor = (claim: Claim): number[] =>
  SOURCES.flatMap((source, i) => (source.claims.includes(claim) ? [i + 1] : []));
