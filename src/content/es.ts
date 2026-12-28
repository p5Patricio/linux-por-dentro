import type { Verdict } from '../stage/facts';
import type { SourceGroup } from './sources';
import type {
  EventId, KernelChoice, LaptopPart, Layer, Person, Segment, ServerLoad, ServerNode, TraceStop, UserlandChoice,
} from '../stage/state';

export interface Step<S extends string> {
  stop: S; title: string; text: string; code?: string;
  returning?: boolean; asleep?: boolean; load?: ServerLoad;
}
export interface StepsCopy<S extends string> {
  title: string; lead: string; choose: string;
  stops: Record<S, string>; commands: { id: string; label: string; steps: Step<S>[] }[];
}

export interface Copy {
  lang: 'es' | 'en';
  meta: { title: string; description: string };
  site: string;
  skip: string;
  menu: string;
  language: string;
  theme: { toDark: string; toLight: string };
  nav: { history: string; pieces: string; mix: string; trace: string; kernel: string; laptop: string; server: string; people: string; size: string };
  hero: {
    title: string; lead: string; install: string; hint: string;
    doneTitle: string; done: string; remove: string; next: string;
  };
  legend: { gnu: string; linux: string; other: string };
  stage: string;
  flat: string;
  history: { title: string; lead: string; events: Record<EventId, { year: string; title: string; text: string }> };
  pieces: { title: string; lead: string; tags: Record<Layer, string>; items: Record<Layer, { name: string; origin: string; text: string; tryIt: string }> };
  mix: {
    title: string; lead: string; kernelLabel: string; userlandLabel: string;
    kernels: Record<KernelChoice, string>; userlands: Record<UserlandChoice, string>;
    outcomes: { boots: string; unshipped: string; fails: string };
    verdicts: Record<Verdict, { name: string; text: string }>;
    debateTitle: string; debate: string[];
  };
  steps: { next: string; back: string; again: string; progress: string };
  trace: StepsCopy<TraceStop>;
  laptop: StepsCopy<LaptopPart>;
  server: StepsCopy<ServerNode> & { note: string };
  kernel: { title: string; lead: string; items: Record<Segment, { name: string; text: string; tryIt: string }> };
  people: { title: string; lead: string; photo: string; cropped: string; noPhoto: string; items: Record<Person, { name: string; text: string }> };
  size: {
    title: string; lead: string; slider: string; lines: string; version: string; paper: string;
    reference: string; note: string; metres: string; centimetres: string; locale: string;
  };
  end: { title: string; text: string; places: string[]; replay: string; credit: string; cta: string; tux: string; groups: Record<SourceGroup, string>; sources: string; sourcesChecked: string };
  sourceLabel: string;
  tryLabel: string;
}

export const es: Copy = {
  lang: 'es',
  meta: {
    title: 'Linux por dentro: la historia de GNU y Linux en 3D',
    description: 'Arma, abre y recorre un sistema operativo en 3D para entender qué es GNU, qué es Linux y por qué se necesitaron el uno al otro.',
  },
  site: 'Linux por dentro',
  skip: 'Saltar al contenido',
  menu: 'Capítulos',
  language: 'Idioma',
  theme: { toDark: 'Cambiar a tema oscuro', toLight: 'Cambiar a tema claro' },
  nav: {
    history: 'Historia', pieces: 'Piezas', mix: 'Combinaciones', trace: 'Un comando',
    kernel: 'El núcleo', laptop: 'Laptop', server: 'Servidores', people: 'Personas', size: 'Tamaño',
  },
  hero: {
    title: 'El núcleo que faltaba',
    lead: 'En 1991, el proyecto GNU tenía casi un sistema operativo completo. Solo le faltaba la pieza del centro, y Tux la trae consigo. Ponla tú.',
    install: 'Colocar el núcleo',
    hint: 'También puedes arrastrar la pieza amarilla hasta el hueco.',
    doneTitle: 'Ya arranca.',
    done: 'Lo rojo es GNU. Lo amarillo es Linux. Juntos forman el sistema que mucha gente llama simplemente “Linux”.',
    remove: 'Sacar el núcleo',
    next: 'Ver cómo llegamos aquí',
  },
  legend: { gnu: 'GNU', linux: 'Linux', other: 'Otros proyectos' },
  stage: 'Modelo 3D del sistema. Los textos de cada capítulo describen lo que muestra.',
  flat: 'Tu navegador no pudo abrir el modelo 3D. Este corte muestra las mismas capas.',
  history: {
    title: 'Ocho años alrededor de un hueco',
    lead: 'GNU se construyó de afuera hacia adentro. Baja y mira cómo se arma.',
    events: {
      unix: { year: '1969', title: 'Unix, el molde', text: 'Ken Thompson y Dennis Ritchie crean Unix en los laboratorios Bell. Son programas pequeños que cooperan alrededor de un núcleo. La idea se vuelve el molde de todo lo que sigue, pero el código tiene dueño.' },
      gnu: { year: '1983', title: 'Un plan para rehacerlo libre', text: 'El 27 de septiembre, Richard Stallman anuncia GNU: un sistema compatible con Unix que cualquiera pueda usar, estudiar, modificar y compartir. Su nombre es un chiste recursivo: “GNU’s Not Unix”.' },
      emacs: { year: '1985', title: 'Primero, dónde escribir', text: 'GNU Emacs, el editor, ya circula. Ese mismo año nace la Free Software Foundation para financiar el trabajo.' },
      gcc: { year: '1987', title: 'La herramienta que hace las demás', text: 'Sale GCC, el compilador que convierte código en programas. Es el anillo que rodea todo: con él se construyen las otras piezas, y años después también Linux.' },
      bash: { year: '1989', title: 'Una cáscara y una licencia', text: 'Brian Fox publica Bash, el intérprete de comandos. También aparece la GPL, una licencia que permite copiar y modificar, con una condición: quien distribuya su versión debe conservar esas mismas libertades.' },
      gap: { year: '1990', title: 'Todo menos el centro', text: 'Las utilidades se publican y la biblioteca de C está muy avanzada. Falta el núcleo, la pieza que habla con la máquina. GNU empieza el suyo, Hurd, con un diseño ambicioso que avanza despacio.' },
      linux: { year: '1991', title: 'Un pasatiempo en Helsinki', text: 'El 25 de agosto, Linus Torvalds, estudiante de 21 años, escribe que hace un sistema libre: “just a hobby, won’t be big and professional like gnu”. En septiembre sube la versión 0.01: 10,239 líneas.' },
      gpl: { year: '1992', title: 'La pieza encaja', text: 'La primera licencia de Linux prohibía cobrar por distribuirlo. Torvalds lo cambia a la GPL, y el núcleo y las piezas de GNU ya pueden viajar juntos sin trabas.' },
      distros: { year: '1993', title: 'Alguien lo arma por ti', text: 'Juntar las piezas a mano era difícil. Patrick Volkerding publica Slackware en julio e Ian Murdock anuncia Debian en agosto. Una distribución es eso: núcleo, herramientas, aplicaciones y una forma de instalarlas.' },
      one: { year: '1994', title: 'Linux 1.0', text: 'En marzo, el núcleo llega a la versión 1.0 con 176,250 líneas. Ya tiene red y funciona en PC comunes.' },
      tux: { year: '1996', title: 'Linux tiene cara', text: 'Torvalds quiere un pingüino como mascota y Larry Ewing dibuja a Tux: contento, redondo y recién comido. Desde entonces acompaña al núcleo a todas partes.' },
      git: { year: '2005', title: 'Una herramienta para miles de manos', text: 'El proyecto pierde el programa que usaba para coordinar cambios. Torvalds empieza a escribir Git en abril. Hoy lo usa casi toda la industria, dentro y fuera de Linux.' },
      android: { year: '2008', title: 'Linux sin GNU', text: 'Llega el primer teléfono con Android. Usa el núcleo Linux, pero sus capas son otras. Es la prueba más clara de que Linux y GNU son cosas distintas.' },
      top500: { year: '2017', title: 'Las 500 más rápidas', text: 'Desde noviembre, todas las supercomputadoras de la lista TOP500 usan sistemas con núcleo Linux.' },
      today: { year: '2026', title: 'Linux 7.4', text: 'El 20 de diciembre sale la versión 7.4. El árbol de código ronda los 41.6 millones de líneas, y su corazón sigue siendo la misma pieza: la que conecta los programas con la máquina.' },
    },
  },
  pieces: {
    title: 'Ábrelo y mira qué hay',
    lead: 'La palabra “kernel” es la semilla de una nuez. “Shell” es su cáscara. Elige una capa para distinguirla.',
    tags: { apps: 'Aplicaciones', toolchain: 'GCC', bash: 'Bash', coreutils: 'Coreutils', glibc: 'glibc', kernel: 'Linux' },
    items: {
      apps: { name: 'Aplicaciones y escritorio', origin: 'Muchos proyectos', text: 'Lo que ves y tocas: ventanas, navegador, terminal. Aquí conviven programas de GNU, como Emacs, con los de cientos de proyectos independientes.', tryIt: 'echo $XDG_CURRENT_DESKTOP' },
      toolchain: { name: 'GCC y herramientas', origin: 'GNU', text: 'El taller. GCC traduce el código fuente a instrucciones que el procesador entiende. No necesitas tenerlo abierto para usar el sistema, pero con él se fabricó buena parte de lo demás.', tryIt: 'gcc --version' },
      bash: { name: 'Bash', origin: 'GNU', text: 'La cáscara. Lee lo que escribes, decide qué programa hace falta y lo pone a trabajar.', tryIt: 'echo $BASH_VERSION' },
      coreutils: { name: 'Coreutils', origin: 'GNU', text: 'Unas cien herramientas pequeñas: ls enumera, cp copia, sort ordena. Cada una hace una cosa, y se combinan entre sí.', tryIt: 'ls --version' },
      glibc: { name: 'glibc, la biblioteca de C', origin: 'GNU', text: 'La puerta al núcleo. Casi todos los programas pasan por ella para pedir algo: abrir un archivo, reservar memoria, escribir en pantalla.', tryIt: 'ldd --version' },
      kernel: { name: 'Linux, el núcleo', origin: 'Linux', text: 'La única pieza que habla directamente con la máquina. Reparte el procesador, la memoria y los dispositivos entre todos los programas.', tryIt: 'uname -sr' },
    },
  },
  mix: {
    title: 'Cambia las piezas y verás la diferencia',
    lead: 'GNU y Linux casi siempre van juntos, por eso se confunden. Sepáralos y prueba qué queda.',
    kernelLabel: 'Núcleo',
    userlandLabel: 'Capas a su alrededor',
    kernels: { linux: 'Linux', hurd: 'GNU Hurd', none: 'Ninguno' },
    userlands: { gnu: 'GNU', android: 'Android', busybox: 'musl y BusyBox', none: 'Ninguna' },
    outcomes: { boots: 'Funciona', unshipped: 'Nadie lo distribuye', fails: 'No arranca' },
    verdicts: {
      'linux-gnu': { name: 'Debian, Ubuntu, Fedora, Arch…', text: 'La combinación más conocida. El núcleo es Linux y las herramientas básicas son de GNU.' },
      'linux-android': { name: 'Android', text: 'Tiene Linux, pero casi nada de GNU: usa su propia biblioteca de C (Bionic) y su propio entorno para las apps.' },
      'linux-busybox': { name: 'Alpine Linux', text: 'Linux con piezas más pequeñas en lugar de glibc y Coreutils. Es muy común dentro de contenedores.' },
      'linux-none': { name: 'Kernel panic', text: 'El núcleo arranca, reconoce la máquina, busca el primer programa que debe ejecutar y no encuentra ninguno. Se detiene ahí.' },
      'hurd-gnu': { name: 'Debian GNU/Hurd', text: 'GNU sin Linux. El núcleo que GNU empezó en 1990 existe y se puede instalar, aunque es experimental y admite poco hardware. En lugar de una sola pieza, reparte el trabajo entre varios servidores.' },
      'hurd-android': { name: 'Una idea sin producto', text: 'Android depende de funciones propias de Linux. Habría que reescribir una parte importante para llevarlo a Hurd.' },
      'hurd-busybox': { name: 'Una idea sin producto', text: 'musl está escrita para hablar con Linux. Para usarla con Hurd habría que adaptarla.' },
      'hurd-none': { name: 'Un núcleo a solas', text: 'Pasa lo mismo que con Linux: sin programas a su alrededor, un núcleo no tiene a quién servir.' },
      'none-any': { name: 'Archivos en un disco', text: 'Los programas están ahí, pero nadie los carga en memoria ni les da turno en el procesador. Así estaba GNU en 1990.' },
      'none-none': { name: 'Una máquina apagada', text: 'Sin núcleo y sin programas solo queda el hardware.' },
    },
    debateTitle: 'Entonces, ¿cómo se llama?',
    debate: [
      'La Free Software Foundation pide decir “GNU/Linux”, porque el sistema combina ambos proyectos y el nombre corto borra a uno de ellos.',
      'Muchas distribuciones y la mayoría de la gente dicen “Linux”: es más breve y es el nombre que se popularizó. Debian usa “GNU/Linux”.',
      'Los dos usos son comunes. Lo importante es saber que “Linux”, en sentido estricto, es solo la pieza amarilla.',
    ],
  },
  steps: { next: 'Siguiente paso', back: 'Paso anterior', again: 'Repetir desde el inicio', progress: 'Paso {n} de {total}' },
  trace: {
    title: 'Un comando, de la tecla al disco',
    lead: 'Elige un comando y síguelo por dentro. Cada paso cruza una capa.',
    choose: 'Comando',
    stops: { apps: 'Terminal', bash: 'Bash', coreutils: 'Coreutils', glibc: 'glibc', kernel: 'Linux', chip: 'Hardware' },
    commands: [
      {
        id: 'ls', label: 'ls',
        steps: [
          { stop: 'apps', title: 'Escribes dos letras', text: 'La terminal es solo una ventana. Recoge las teclas y las entrega a Bash cuando presionas Enter.', code: '$ ls' },
          { stop: 'bash', title: 'Bash busca el programa', text: '“ls” no es parte de Bash. Lo busca en una lista de carpetas llamada PATH y lo encuentra.', code: 'PATH → /usr/bin/ls' },
          { stop: 'kernel', title: 'Linux crea un proceso', text: 'Bash no puede ejecutar nada por su cuenta: se lo pide al núcleo, que crea un proceso y carga ls en memoria.', code: 'execve("/usr/bin/ls", ["ls"], …) = 0' },
          { stop: 'coreutils', title: 'ls empieza a trabajar', text: 'No le diste una carpeta, así que usa la actual. Necesita abrirla.', code: 'opendir(".")' },
          { stop: 'glibc', title: 'glibc traduce la petición', text: 'Convierte esa función en una llamada al sistema, el único idioma que el núcleo acepta.', code: 'opendir(".") → openat(AT_FDCWD, ".", …)' },
          { stop: 'kernel', title: 'Linux revisa los permisos', text: 'Confirma que puedes leer la carpeta y averigua en qué sistema de archivos está. Le asigna el número 3.', code: 'openat(AT_FDCWD, ".", O_RDONLY|O_DIRECTORY) = 3' },
          { stop: 'chip', title: 'El disco responde', text: 'ls pide los nombres. Si no están ya en memoria, Linux los trae del disco. La próxima vez los tendrá a mano y se saltará este paso.', code: 'getdents64(3, …)' },
          { stop: 'coreutils', returning: true, title: 'ls ordena los nombres', text: 'Los datos regresan sin formato. ls los ordena y los acomoda en columnas.', code: 'fotos  notas.txt' },
          { stop: 'kernel', returning: true, title: 'Otra vez por el núcleo', text: 'Escribir en pantalla también es una petición. Linux lleva el texto hasta la terminal.', code: 'write(1, "fotos  notas.txt\\n", 17) = 17' },
          { stop: 'apps', returning: true, title: 'Lo ves', text: 'La terminal dibuja las letras y Bash vuelve a esperar. Todo esto suele tardar milésimas de segundo.', code: 'fotos  notas.txt' },
        ],
      },
      {
        id: 'cat', label: 'cat notas.txt',
        steps: [
          { stop: 'apps', title: 'Pides leer un archivo', text: 'La terminal entrega la línea completa a Bash.', code: '$ cat notas.txt' },
          { stop: 'bash', title: 'Bash separa las palabras', text: 'La primera es el programa. El resto son datos para ese programa.', code: '["cat", "notas.txt"]' },
          { stop: 'kernel', title: 'Linux crea un proceso', text: 'Carga cat en memoria y le entrega la lista de palabras.', code: 'execve("/usr/bin/cat", ["cat", "notas.txt"], …) = 0' },
          { stop: 'coreutils', title: 'cat quiere abrir el archivo', text: 'cat no sabe nada de discos. Solo pide el archivo por su nombre.' },
          { stop: 'glibc', title: 'glibc traduce la petición', text: 'La convierte en una llamada al sistema, igual que hizo con ls.', code: 'open("notas.txt") → openat(AT_FDCWD, "notas.txt", …)' },
          { stop: 'kernel', title: 'Linux le da un número', text: 'Si tienes permiso, el núcleo abre el archivo y devuelve un 3. Desde ahora, “3” significa ese archivo para cat.', code: 'openat(AT_FDCWD, "notas.txt", O_RDONLY) = 3' },
          { stop: 'chip', title: 'El disco entrega los datos', text: 'Linux los guarda también en memoria libre por si alguien los vuelve a pedir.' },
          { stop: 'coreutils', returning: true, title: 'cat recibe el contenido', text: 'Doce bytes: las letras, el espacio y el salto de línea.', code: 'read(3, "Comprar pan\\n", 131072) = 12' },
          { stop: 'kernel', returning: true, title: 'Otra vez por el núcleo', text: 'cat pide escribir lo mismo que leyó, sin cambiar nada. Linux lo lleva a la terminal.', code: 'write(1, "Comprar pan\\n", 12) = 12' },
          { stop: 'apps', returning: true, title: 'Lo ves', text: 'La terminal dibuja el texto y cat termina.', code: 'Comprar pan' },
        ],
      },
      {
        id: 'echo', label: 'echo hola',
        steps: [
          { stop: 'apps', title: 'Pides un saludo', text: 'La terminal entrega la línea a Bash, como siempre.', code: '$ echo hola' },
          { stop: 'bash', title: 'Esta vez Bash lo hace solo', text: 'Bash trae su propio echo, así que no busca ningún programa ni crea un proceso. Coreutils se queda sin trabajo.', code: 'type echo → echo is a shell builtin' },
          { stop: 'glibc', title: 'glibc pide escribir', text: 'Aunque Bash resuelva todo por dentro, no puede tocar la pantalla. Necesita pedirlo.' },
          { stop: 'kernel', title: 'Linux lleva el texto', text: 'Cinco bytes: cuatro letras y el salto de línea. No hace falta el disco.', code: 'write(1, "hola\\n", 5) = 5' },
          { stop: 'apps', returning: true, title: 'Lo ves', text: 'Un camino más corto que el de ls, con la misma regla: todos pasan por el núcleo.', code: 'hola' },
        ],
      },
    ],
  },
  kernel: {
    title: 'Dentro de la pieza amarilla',
    lead: 'El núcleo tiene cinco grandes trabajos. Toca un gajo o elige uno de la lista.',
    items: {
      processes: { name: 'Repartir el procesador', text: 'Hay más programas que procesadores. Linux les da turnos muy cortos y cambia tan rápido que parecen correr al mismo tiempo.', tryIt: 'ps -e | wc -l' },
      memory: { name: 'Repartir la memoria', text: 'Cada programa cree tener la memoria para él solo. Linux mantiene esa ilusión e impide que uno lea lo que guarda otro.', tryIt: 'free -h' },
      files: { name: 'Ordenar los archivos', text: 'Un disco, una memoria USB y una carpeta en red funcionan distinto. Linux los presenta como un solo árbol que empieza en “/”.', tryIt: 'findmnt /' },
      network: { name: 'Conectar con la red', text: 'Parte los datos en paquetes, los manda y arma los que llegan. Los programas solo ven una conexión abierta.', tryIt: 'ss -t' },
      drivers: { name: 'Hablar con los aparatos', text: 'Los controladores traducen las órdenes generales a las de cada tarjeta, teclado o cámara. Son la mayor parte del código del núcleo.', tryIt: 'lsmod' },
    },
  },
  laptop: {
    title: 'Linux dentro de tu laptop',
    lead: 'Ningún programa toca el teclado, el disco ni la pantalla. Todo pasa por la esfera amarilla. Elige qué hacer y síguelo.',
    choose: 'Qué haces',
    stops: { keyboard: 'Teclado', program: 'Programa', kernel: 'Linux', cpu: 'Procesador', memory: 'Memoria', disk: 'Disco', wifi: 'Wi-Fi', battery: 'Batería', screen: 'Pantalla' },
    commands: [
      {
        id: 'key', label: 'Presionar una tecla',
        steps: [
          { stop: 'keyboard', title: 'Presionas la A', text: 'El teclado no sabe de letras. Solo avisa qué tecla bajó, con un número.' },
          { stop: 'kernel', title: 'Linux recibe el aviso', text: 'El controlador del teclado convierte esa señal en un evento que se entiende igual en cualquier modelo de teclado.', code: 'EV_KEY  KEY_A  1' },
          { stop: 'program', title: 'El programa decide', text: 'El escritorio pasa el evento a la ventana que tienes al frente. Ahí la tecla se vuelve una “a”, según el idioma de tu teclado.' },
          { stop: 'kernel', title: 'Ahora hay que dibujarla', text: 'La ventana cambió, pero el escritorio tampoco puede tocar la pantalla. Entrega la imagen nueva al controlador de gráficos de Linux.' },
          { stop: 'screen', title: 'Aparece la letra', text: 'Todo el viaje tarda milésimas de segundo y se repite con cada tecla.' },
        ],
      },
      {
        id: 'photo', label: 'Abrir una foto',
        steps: [
          { stop: 'program', title: 'Haces doble clic', text: 'El visor pide la foto por su nombre. No sabe en qué disco está ni cómo se lee.', code: 'openat(AT_FDCWD, "playa.jpg", O_RDONLY)' },
          { stop: 'kernel', title: 'Linux la localiza', text: 'Revisa que tengas permiso y consulta el sistema de archivos para saber en qué parte del disco está.' },
          { stop: 'disk', title: 'El disco entrega los datos', text: 'El controlador pide justo esos bloques. El programa espera mientras otros usan el procesador.' },
          { stop: 'memory', title: 'Linux guarda una copia', text: 'Los datos quedan en memoria. Si abres la foto otra vez, saldrá de ahí, mucho más rápido.' },
          { stop: 'cpu', title: 'El procesador hace las cuentas', text: 'Un JPG viene comprimido. El visor lo descomprime en los turnos de procesador que Linux le da.' },
          { stop: 'screen', title: 'Ves la foto', text: 'La imagen llega a la pantalla por el mismo camino que la letra: a través del núcleo.' },
        ],
      },
      {
        id: 'web', label: 'Cargar una página',
        steps: [
          { stop: 'program', title: 'Escribes una dirección', text: 'El navegador pide una conexión con otra computadora. No sabe si usas Wi-Fi o cable.', code: 'connect(5, {sin_port=htons(443), …})' },
          { stop: 'kernel', title: 'Linux arma los paquetes', text: 'Parte la petición en pedazos pequeños y escribe en cada uno a dónde va.' },
          { stop: 'wifi', title: 'La tarjeta los manda', text: 'El controlador le indica a la tarjeta Wi-Fi qué enviar. La respuesta vuelve por el aire, también en pedazos.' },
          { stop: 'memory', title: 'Los pedazos se juntan', text: 'Linux los ordena en memoria, pide de nuevo los que falten y se los entrega al navegador.' },
          { stop: 'screen', title: 'Aparece la página', text: 'Del otro lado respondió un servidor. Es muy probable que también usara Linux: míralo en el siguiente capítulo.' },
        ],
      },
      {
        id: 'lid', label: 'Cerrar la tapa',
        steps: [
          { stop: 'kernel', asleep: true, title: 'Cierras la tapa', text: 'Un sensor avisa a Linux. Lo habitual es que el sistema decida suspender la laptop.' },
          { stop: 'cpu', asleep: true, title: 'Todo se detiene', text: 'Linux congela los programas donde estaban y apaga los dispositivos.' },
          { stop: 'memory', asleep: true, title: 'La memoria sigue despierta', text: 'Conserva tus programas y documentos abiertos con un consumo mínimo.' },
          { stop: 'battery', asleep: true, title: 'La batería casi no baja', text: 'Con lo demás apagado, la carga se usa sobre todo para mantener la memoria.' },
          { stop: 'screen', title: 'La abres y todo sigue ahí', text: 'Linux despierta los dispositivos y descongela los programas en el punto exacto en que se quedaron.' },
        ],
      },
    ],
  },
  server: {
    title: 'Linux al otro lado de la página',
    lead: 'Un servidor es una computadora que trabaja para otras. Linux aparece en 65 de cada 100 sitios web cuyo sistema se conoce.',
    choose: 'Qué pasa',
    stops: { client: 'Visitante', card: 'Tarjeta de red', kernel: 'Linux', web: 'Servidor web', app: 'Aplicación', database: 'Base de datos', disk: 'Disco' },
    commands: [
      {
        id: 'visit', label: 'Llega una visita',
        steps: [
          { stop: 'client', title: 'Alguien abre tu página', text: 'Su teléfono manda una petición que cruza internet hasta este equipo.', code: 'GET / HTTP/1.1' },
          { stop: 'card', title: 'El paquete entra', text: 'La tarjeta de red avisa a Linux que llegó algo.' },
          { stop: 'kernel', title: 'Linux busca al destinatario', text: 'Cada paquete trae un número de puerto. El 443 es el de las páginas seguras, y Linux sabe qué programa lo atiende.', code: 'puerto 443 → servidor web' },
          { stop: 'web', title: 'El servidor web atiende', text: 'Un programa como nginx lee la petición. Si pide una imagen, la entrega él mismo. Si hay que calcular algo, llama a la aplicación.' },
          { stop: 'app', title: 'La aplicación arma la respuesta', text: 'Aquí corre el código propio del sitio. Le falta un dato: el pedido de este cliente.' },
          { stop: 'database', title: 'La base de datos lo busca', text: 'Los programas están separados, así que se hablan por la red interna que Linux les da.' },
          { stop: 'disk', title: 'El dato sale del disco', text: 'Si no estaba ya en memoria, Linux lo lee del disco y se lo entrega a la base de datos.' },
          { stop: 'kernel', title: 'La respuesta vuelve a salir', text: 'Todo regresa por el núcleo, que lo parte en paquetes y los envía.' },
          { stop: 'client', title: 'La página aparece', text: 'Es el mismo Linux de la laptop. Cambia el trabajo que le piden.' },
        ],
      },
      {
        id: 'crowd', label: 'Llegan miles a la vez',
        steps: [
          { stop: 'client', load: 'crowd', title: 'Todos entran al mismo tiempo', text: 'Empieza una venta y miles de personas abren la página en el mismo minuto.' },
          { stop: 'kernel', load: 'crowd', title: 'Linux vigila las conexiones', text: 'La mayoría está en espera. Linux avisa al servidor web solo cuáles tienen algo nuevo, para que no las revise una por una.', code: 'epoll_wait(…) → 12 conexiones listas' },
          { stop: 'web', load: 'crowd', title: 'Pocos procesos, muchas visitas', text: 'Gracias a eso, nginx atiende miles de conexiones con unos cuantos procesos.' },
          { stop: 'app', load: 'crowd', title: 'Nadie acapara la máquina', text: 'Linux puede poner un tope de procesador y memoria a cada contenedor. Si la aplicación se satura, deja espacio a los demás.', code: 'cpu.max   memory.max' },
          { stop: 'client', load: 'crowd', title: 'Cada quien recibe su página', text: 'Si no alcanza con un servidor, se añaden más, con el mismo sistema.' },
        ],
      },
      {
        id: 'down', label: 'Se cae un programa',
        steps: [
          { stop: 'app', load: 'down', title: 'La aplicación falla', text: 'Un error en el código la detiene. En un servidor no hay nadie sentado enfrente para volver a abrirla.' },
          { stop: 'kernel', load: 'down', title: 'El daño no se extiende', text: 'Linux separa la memoria de cada proceso. La base de datos y el servidor web siguen trabajando.' },
          { stop: 'web', load: 'down', title: 'La visita recibe un aviso', text: 'El servidor web no logra hablar con la aplicación y responde con un error temporal.', code: '502 Bad Gateway' },
          { stop: 'app', title: 'Vuelve a arrancar sola', text: 'Un vigilante como systemd nota la caída y la inicia de nuevo, si así se configuró.', code: 'Restart=on-failure' },
          { stop: 'client', title: 'La página regresa', text: 'Por eso un servidor puede atender día y noche sin que alguien lo mire todo el tiempo.' },
        ],
      },
    ],
    note: 'Las tres cajas son contenedores: programas aislados entre sí que comparten un mismo núcleo. No son computadoras completas, por eso arrancan rápido y caben muchos en un equipo.',
  },
  people: {
    title: 'Quién hizo cada pieza',
    lead: 'Miles de personas han trabajado en esto. Estas diez te ayudan a ubicar las piezas. Elige un nombre y verás la suya.',
    photo: 'Foto de {of}: {author}', cropped: 'recortada', noPhoto: 'No encontramos un retrato con licencia libre.',
    items: {
      stallman: { name: 'Richard Stallman', text: 'Inició GNU y la Free Software Foundation. Escribió las primeras versiones de GNU Emacs y GCC, y la primera GPL.' },
      torvalds: { name: 'Linus Torvalds', text: 'Escribió la primera versión de Linux y todavía decide qué entra al núcleo. También creó Git.' },
      unix: { name: 'Ken Thompson y Dennis Ritchie', text: 'Crearon Unix. Ritchie creó además el lenguaje C, en el que se escribió casi todo lo que ves aquí.' },
      tanenbaum: { name: 'Andrew Tanenbaum', text: 'Escribió MINIX, un sistema pequeño para enseñar. Torvalds lo usaba cuando empezó Linux, y ambos discutieron en público sobre cómo debe ser un núcleo.' },
      fox: { name: 'Brian Fox', text: 'Escribió Bash para la Free Software Foundation. Chet Ramey lo ha mantenido durante décadas.' },
      mcgrath: { name: 'Roland McGrath', text: 'Empezó glibc en 1987, todavía adolescente, y siguió en el proyecto durante treinta años.' },
      mackenzie: { name: 'David MacKenzie', text: 'Publicó en 1990 y 1991 las colecciones de herramientas que después se unieron en Coreutils.' },
      murdock: { name: 'Ian Murdock', text: 'Fundó Debian: tomó todas las piezas y propuso armarlas en comunidad, con reglas claras.' },
      sharp: { name: 'Sage Sharp', text: 'Escribió el controlador que hizo de Linux el primer sistema con soporte oficial para USB 3.0, en 2009.' },
      ewing: { name: 'Larry Ewing', text: 'Dibujó a Tux, el pingüino de Linux, en 1996. Lo hizo con GIMP, otro programa libre.' },
    },
  },
  size: {
    title: 'De semilla a gigante',
    lead: 'El volumen de la esfera es proporcional al código del núcleo. Mueve el control y compárala con la primera versión.',
    slider: 'Versión de Linux',
    lines: 'líneas de código',
    version: 'Linux {v}, {y}',
    paper: 'Impreso a 50 líneas por hoja, haría una pila de {h}.',
    reference: 'La bolita de al lado es la versión 0.01, a la misma escala.',
    note: 'Líneas totales, con comentarios. Las cifras vienen de fuentes distintas, así que tómalas como aproximadas.',
    metres: 'm', centimetres: 'cm', locale: 'es-MX',
  },
  end: {
    title: 'Ahora está en todas partes',
    text: 'Es probable que hoy ya lo hayas usado varias veces sin verlo.',
    places: [
      'En los teléfonos con Android, que llevan el núcleo Linux.',
      'En buena parte de los servidores que responden cuando abres una página.',
      'En las 500 supercomputadoras de la lista TOP500.',
      'En Marte: el helicóptero Ingenuity voló con Linux a bordo.',
    ],
    replay: 'Volver al principio',
    credit: 'Diseñado y desarrollado por Symmetrical Code, estudio de software en Guanajuato, México.',
    cta: 'Conoce el estudio',
    tux: 'Tux es una versión 3D del dibujo original de Larry Ewing (lewing@isc.tamu.edu), hecho con The GIMP. Linux es una marca registrada de Linus Torvalds.',
    groups: { history: 'Historia', system: 'Piezas, combinaciones y tamaño', machines: 'Laptop y servidores', people: 'Personas', today: 'Linux hoy' },
    sources: 'Fuentes',
    sourcesChecked: 'Datos contrastados el {date}.',
  },
  sourceLabel: 'Fuente',
  tryLabel: 'En una terminal de GNU/Linux:',
};
