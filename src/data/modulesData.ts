import { ModuleData } from '../types/app';

export const MODULES_DATA: ModuleData[] = [
  {
    id: 'introduccion',
    number: 1,
    title: 'Introducción a las Máquinas y Mecanismos',
    shortTitle: 'Máquinas y Mecanismos',
    subtitle: 'Comprende cómo el ser humano multiplica su fuerza y transforma el movimiento.',
    discoverHook:
      'Desde levantar una roca gigante hasta hacer avanzar una bicicleta, casi todo lo que nos rodea funciona gracias a un mecanismo oculto.',
    discoverQuestion:
      '¿Por qué unas tijeras cortan papel con tanta facilidad si nuestros dedos por sí solos no pueden rasgar un cartón grueso?',
    concepts: [
      {
        title: '¿Qué es una máquina?',
        summary:
          'Es un conjunto de piezas móviles y fijas que aprovecha la energía para realizar un trabajo, reduciendo el esfuerzo humano o aumentando la precisión.',
      },
      {
        title: '¿Qué es un mecanismo?',
        summary:
          'Es el corazón interno de una máquina: los elementos encargados de transmitir y transformar fuerzas y movimientos desde un punto de entrada hasta uno de salida.',
      },
      {
        title: 'Máquina simple vs. Máquina compuesta',
        summary:
          'Las máquinas simples tienen un solo mecanismo básico (palanca, polea, plano inclinado, cuña, tornillo, rueda). Las compuestas combinan varias máquinas simples trabajando juntas.',
        keyFormulaOrRule: 'Máquina compuesta = Unión de 2 o más máquinas simples',
      },
      {
        title: '¿Para qué sirven los mecanismos?',
        summary:
          'Permiten multiplicar la fuerza, cambiar la dirección del movimiento, aumentar o disminuir la velocidad, o transformar un giro en un desplazamiento recto.',
      },
    ],
    examples: [
      {
        name: 'Tijeras escolares',
        description: 'Dos palancas unidas por un tornillo con hojas en forma de cuña.',
        mechanismNote: 'Combina palanca + cuña + eje',
      },
      {
        name: 'Bicicleta',
        description: 'Transforma el pedaleo circular en desplazamiento veloz sobre el suelo.',
        mechanismNote: 'Ruedas, ejes, palancas, piñones y cadena',
      },
      {
        name: 'Rampa de acceso',
        description: 'Permite subir sillas de ruedas o cargas pesadas sin levantarlas verticalmente.',
        mechanismNote: 'Máquina simple: plano inclinado',
      },
    ],
    practiceTitle: 'Clasifica cada máquina',
    practiceInstructions: 'Identifica si los siguientes objetos cotidianos son máquinas simples, compuestas o cuál es su función principal.',
    practiceItems: [
      {
        id: 'intro-p1',
        prompt: 'Una rampa de madera apoyada en un camión para subir una caja es una:',
        options: ['Máquina simple', 'Máquina compuesta', 'Fuente de electricidad'],
        correctIndex: 0,
        feedback: '¡Correcto! La rampa es un plano inclinado, una de las seis máquinas simples clásicas.',
      },
      {
        id: 'intro-p2',
        prompt: 'Una bicicleta integra pedales, cadena, piñones, frenos y ruedas. Por lo tanto es una:',
        options: ['Máquina simple', 'Máquina compuesta', 'Pieza sin mecanismo'],
        correctIndex: 1,
        feedback: '¡Exacto! Al combinar varios mecanismos y máquinas simples trabajando en conjunto, forma una máquina compuesta.',
      },
      {
        id: 'intro-p3',
        prompt: 'La función principal de los mecanismos dentro de una máquina es:',
        options: [
          'Decorar la carcasa exterior',
          'Transmitir y transformar fuerzas y movimientos',
          'Aumentar el peso total del objeto',
        ],
        correctIndex: 1,
        feedback: '¡Muy bien! Los mecanismos reciben un movimiento o fuerza inicial y lo transforman en el trabajo útil que necesitamos.',
      },
    ],
    quiz: [
      {
        id: 'intro-q1',
        moduleId: 'introduccion',
        prompt: '¿Cuál de las siguientes afirmaciones define mejor a un mecanismo?',
        options: [
          'Un elemento que solo sirve para decorar máquinas industriales',
          'El conjunto de piezas que transmite y transforma fuerzas y movimientos',
          'Una batería eléctrica recargable de alto voltaje',
          'Cualquier herramienta hecha únicamente de plástico',
        ],
        correctIndex: 1,
        explanation:
          'Un mecanismo es la parte de la máquina encargada de transmitir o transformar un movimiento y una fuerza desde la entrada hasta la salida.',
      },
      {
        id: 'intro-q2',
        moduleId: 'introduccion',
        prompt: '¿Qué diferencia a una máquina compuesta de una máquina simple?',
        options: [
          'La máquina compuesta siempre usa gasolina',
          'La máquina simple es más grande que la compuesta',
          'La máquina compuesta une dos o más máquinas simples para funcionar',
          'La máquina simple no realiza ningún trabajo físico',
        ],
        correctIndex: 2,
        explanation:
          'Las máquinas compuestas (como una bicicleta o una grúa) están formadas por la combinación coordinada de varias máquinas simples.',
      },
      {
        id: 'intro-q3',
        moduleId: 'introduccion',
        prompt: '¿Cuál ejemplo corresponde a una máquina simple en nuestra vida cotidiana?',
        options: [
          'Un reloj mecánico de engranajes',
          'Una escalera eléctrica de centro comercial',
          'Una barra rígida usada para destapar una lata (palanca)',
          'Un automóvil moderno',
        ],
        correctIndex: 2,
        explanation:
          'Una barra rígida apoyada en un punto para hacer palanca es una máquina simple clásica.',
      },
    ],
  },
  {
    id: 'palancas',
    number: 2,
    title: 'Las Palancas',
    shortTitle: 'Las Palancas',
    subtitle: 'Descubre cómo un punto de apoyo bien ubicado multiplica tu fuerza.',
    discoverHook:
      'Arquímedes dijo: "Dadme un punto de apoyo y moveré el mundo". Con una palanca puedes levantar cargas mucho más pesadas que tú.',
    discoverQuestion:
      'Si juegas en un balancín con alguien más pesado que tu, ¿hacia dónde debes sentarte para equilibrarlo?',
    concepts: [
      {
        title: 'Partes de una palanca',
        summary:
          'Toda palanca tiene una barra rígida y tres elementos clave: el Punto de Apoyo o Fulcro (F), la Potencia o fuerza que aplicamos (P) y la Resistencia o carga a vencer (R).',
        keyFormulaOrRule: 'Ley de la palanca: P × Brazo de potencia = R × Brazo de resistencia',
      },
      {
        title: 'Palanca de primer género',
        summary:
          'El punto de apoyo (F) está ubicado entre la potencia (P) y la resistencia (R). Puede multiplicar fuerza o velocidad según dónde esté el apoyo.',
      },
      {
        title: 'Palanca de segundo género',
        summary:
          'La resistencia (R) se encuentra entre el punto de apoyo (F) y la potencia (P). Siempre otorga ventaja mecánica (ahorra esfuerzo).',
      },
      {
        title: 'Palanca de tercer género',
        summary:
          'La potencia (P) se aplica entre el punto de apoyo (F) y la resistencia (R). Requiere más fuerza, pero logra gran precisión y velocidad en la punta.',
      },
    ],
    examples: [
      {
        name: 'Tijeras y Balancín',
        description: 'El eje central o soporte está en el medio entre tus manos y la carga.',
        mechanismNote: '1.er género (Fulcro en el centro)',
      },
      {
        name: 'Carretilla y Abrebotellas',
        description: 'La carga o chapa queda entre la rueda/borde de apoyo y tu mano.',
        mechanismNote: '2.º género (Resistencia en el centro)',
      },
      {
        name: 'Pinzas y Caña de pescar',
        description: 'Presionas en el centro para manipular objetos delicados en la punta.',
        mechanismNote: '3.er género (Potencia en el centro)',
      },
    ],
    practiceTitle: 'Identifica el género de cada palanca',
    practiceInstructions: 'Observa qué elemento está en el centro y clasifica estas herramientas reales.',
    practiceItems: [
      {
        id: 'pal-p1',
        prompt: 'En una carretilla, la rueda delantera es el apoyo, la tierra va en el platón central y tú levantas los mangos. Es de:',
        options: ['Primer género', 'Segundo género', 'Tercer género'],
        correctIndex: 1,
        feedback: '¡Bien hecho! Como la resistencia (carga) está en el centro, la carretilla es de segundo género.',
      },
      {
        id: 'pal-p2',
        prompt: 'Al usar unas pinzas de depilar o de laboratorio, el punto unido está atrás, aprietas en el medio y sujetas en la punta. Es de:',
        options: ['Primer género', 'Segundo género', 'Tercer género'],
        correctIndex: 2,
        feedback: '¡Exacto! Cuando la fuerza (potencia) se aplica en el centro, es una palanca de tercer género.',
      },
      {
        id: 'pal-p3',
        prompt: 'Para levantar una piedra pesada con el menor esfuerzo posible usando una barra, el punto de apoyo debe quedar:',
        options: ['Muy cerca de la piedra', 'Muy cerca de tus manos', 'Exactamente igual en cualquier parte'],
        correctIndex: 0,
        feedback: '¡Correcto! Al acercar el fulcro a la carga, alargas tu brazo de potencia y multiplicas la fuerza.',
      },
    ],
    quiz: [
      {
        id: 'pal-q1',
        moduleId: 'palancas',
        prompt: '¿Qué elemento se encuentra en el centro en una palanca de primer género como el balancín?',
        options: ['La resistencia', 'La potencia', 'El punto de apoyo (fulcro)', 'El contrapeso'],
        correctIndex: 2,
        explanation: 'En las palancas de primer género (balancín, tijeras, alicates), el fulcro está situado entre la potencia y la resistencia.',
      },
      {
        id: 'pal-q2',
        moduleId: 'palancas',
        prompt: 'Según la ley de la palanca, ¿cómo reduces la fuerza necesaria para levantar una carga?',
        options: [
          'Acortando el brazo de potencia',
          'Aumentando la distancia entre tu mano (potencia) y el punto de apoyo',
          'Quitando el punto de apoyo',
          'Poniendo la carga más lejos del punto de apoyo',
        ],
        correctIndex: 1,
        explanation: 'A mayor brazo de potencia respecto al brazo de resistencia, menor será la fuerza que debes aplicar.',
      },
      {
        id: 'pal-q3',
        moduleId: 'palancas',
        prompt: '¿Cuál de estos objetos es un ejemplo clásico de palanca de segundo género?',
        options: ['Pinzas de cocina', 'Abrebotellas o carretilla', 'Balancín de parque', 'Escoba barrida con dos manos'],
        correctIndex: 1,
        explanation: 'En el abrebotellas y la carretilla, la resistencia (tapa o carga) se sitúa entre el punto de apoyo y la potencia.',
      },
    ],
  },
  {
    id: 'poleas',
    number: 3,
    title: 'Las Poleas y los Polipastos',
    shortTitle: 'Poleas y Polipastos',
    subtitle: 'Eleva cargas pesadas redireccionando cuerdas y dividiendo el peso.',
    discoverHook:
      '¿Cómo logran las grúas de construcción subir vigas de acero a decenas de metros? El secreto está en combinar varias poleas.',
    discoverQuestion:
      'Si una sola polea fija no reduce el peso que levantas, ¿por qué resulta tan útil en un pozo o una bandera?',
    concepts: [
      {
        title: '¿Qué es una polea y cuáles son sus partes?',
        summary:
          'Es una rueda acanalada por donde pasa una cuerda o cable. Sus partes son: la roldana (rueda), la garganta (canal), el eje central y la armadura o soporte.',
      },
      {
        title: 'Polea fija',
        summary:
          'Está sujeta a un punto inmóvil. No disminuye la fuerza necesaria (Ventaja Mecánica = 1), pero cambia la dirección de la fuerza para jalar hacia abajo aprovechando nuestro peso.',
        keyFormulaOrRule: 'Polea fija: Fuerza = Carga (VM = 1)',
      },
      {
        title: 'Polea móvil',
        summary:
          'Se desplaza junto con la carga y está sostenida por dos tramos de cuerda. Divide el esfuerzo a la mitad, aunque debes recoger el doble de cuerda.',
        keyFormulaOrRule: 'Polea móvil: Fuerza = Carga / 2 (VM = 2)',
      },
      {
        title: 'Polipastos',
        summary:
          'Es un sistema que combina poleas fijas y móviles conectadas por una misma cuerda. Cuantos más tramos verticales sostengan la carga, menor será el esfuerzo necesario.',
        keyFormulaOrRule: 'Polipasto: Fuerza = Carga / N.º de tramos portantes',
      },
    ],
    examples: [
      {
        name: 'Asta de bandera del colegio',
        description: 'Permite izar la bandera desde el suelo jalando la cuerda hacia abajo.',
        mechanismNote: 'Polea fija simple',
      },
      {
        name: 'Grúas torre y ascensores',
        description: 'Sistemas de cables y múltiples poleas que multiplican la capacidad de izaje.',
        mechanismNote: 'Polipasto de alta ventaja mecánica',
      },
      {
        name: 'Máquinas de gimnasio',
        description: 'Guían el movimiento de las pesas suavemente en cualquier ángulo.',
        mechanismNote: 'Tren de poleas fijas y móviles',
      },
    ],
    practiceTitle: 'Calcula y elige la polea adecuada',
    practiceInstructions: 'Aplica las reglas de ventaja mecánica para resolver estos casos prácticos.',
    practiceItems: [
      {
        id: 'pol-p1',
        prompt: 'Quieres subir una caja de 60 kg usando una sola polea fija en el techo. ¿Qué fuerza equivalente debes hacer?',
        options: ['30 kg (la mitad)', '60 kg (la misma, pero jalando hacia abajo)', '120 kg (el doble)'],
        correctIndex: 1,
        feedback: '¡Correcto! La polea fija cambia la dirección de la fuerza para mayor comodidad, pero mantiene la misma magnitud.',
      },
      {
        id: 'pol-p2',
        prompt: 'Si utilizas un polipasto de 4 tramos de cuerda sosteniendo una carga de 800 N, ¿cuánta fuerza aplicarás?',
        options: ['200 N', '400 N', '800 N'],
        correctIndex: 0,
        feedback: '¡Excelente cálculo! 800 N dividido entre 4 tramos portantes da solo 200 N de esfuerzo.',
      },
      {
        id: 'pol-p3',
        prompt: '¿Cuál es el canal por donde encaja y corre la cuerda alrededor de la rueda de la polea?',
        options: ['Garganta', 'Armadura', 'Biela'],
        correctIndex: 0,
        feedback: '¡Muy bien! La garganta evita que la cuerda se salga de la roldana durante el movimiento.',
      },
    ],
    quiz: [
      {
        id: 'pol-q1',
        moduleId: 'poleas',
        prompt: '¿Qué ventaja principal ofrece una polea fija frente a levantar una carga directamente con las manos?',
        options: [
          'Reduce el peso de la carga a una décima parte',
          'Cambia la dirección de la fuerza, permitiendo tirar hacia abajo con ayuda de tu propio peso',
          'Elimina por completo la gravedad',
          'Multiplica la velocidad por diez',
        ],
        correctIndex: 1,
        explanation: 'La polea fija tiene ventaja mecánica 1, pero facilita el trabajo al permitir jalar hacia abajo en una postura cómoda.',
      },
      {
        id: 'pol-q2',
        moduleId: 'poleas',
        prompt: 'Un polipasto logra multiplicar la fuerza porque:',
        options: [
          'Combina poleas fijas y móviles repartiendo el peso entre varios tramos de cuerda',
          'Hace que el objeto pese menos en la balanza',
          'Usa imanes internos',
          'Solo gira hacia la izquierda',
        ],
        correctIndex: 0,
        explanation: 'Cada tramo de cuerda que sostiene la polea móvil comparte una fracción de la carga total.',
      },
      {
        id: 'pol-q3',
        moduleId: 'poleas',
        prompt: 'Si una polea móvil reduce tu esfuerzo a la mitad, ¿qué ocurre con la longitud de cuerda que debes recoger?',
        options: [
          'Recoges la mitad de cuerda',
          'Recoges la misma distancia que sube la carga',
          'Debes jalar el doble de cuerda para subir la carga la misma altura',
          'No necesitas mover la cuerda',
        ],
        correctIndex: 2,
        explanation: 'En mecánica nunca se crea energía gratis: al dividir la fuerza entre 2, se duplica la distancia de recorrido.',
      },
    ],
  },
  {
    id: 'plano-inclinado',
    number: 4,
    title: 'El Plano Inclinado',
    shortTitle: 'Plano Inclinado',
    subtitle: 'Sube objetos pesados recorriendo una distancia mayor con menos esfuerzo.',
    discoverHook:
      '¿Cómo pudieron las civilizaciones antiguas elevar bloques de piedra de varias toneladas sin grúas modernas? Usando rampas gigantes.',
    discoverQuestion:
      '¿Por qué una carretera de montaña sube haciendo curvas suaves en lugar de ir en línea recta hacia la cima?',
    concepts: [
      {
        title: '¿Qué es un plano inclinado?',
        summary:
          'Es una superficie plana que forma un ángulo agudo con el suelo horizontal, creando una pendiente gradual para elevar o bajar objetos.',
      },
      {
        title: 'Relación entre longitud, altura y esfuerzo',
        summary:
          'Cuanto más larga y suave sea la rampa (menor ángulo) para alcanzar la misma altura, menor será la fuerza que necesitas para empujar la carga.',
        keyFormulaOrRule: 'Fuerza ideal = Peso × (Altura / Longitud de la rampa)',
      },
      {
        title: 'El intercambio distancia-fuerza',
        summary:
          'El trabajo total para subir a cierta altura es el mismo. El plano inclinado reparte ese esfuerzo a lo largo de un camino más largo y cómodo.',
      },
    ],
    examples: [
      {
        name: 'Rampas de accesibilidad',
        description: 'Facilitan el ingreso de sillas de ruedas y coches de bebé a edificios y colegios.',
        mechanismNote: 'Pendiente suave para menor esfuerzo',
      },
      {
        name: 'Rampas de carga en camiones',
        description: 'Permiten rodar electrodomésticos o cajas pesadas hacia la plataforma.',
        mechanismNote: 'Reduce la fuerza de elevación',
      },
      {
        name: 'Escaleras y carreteras de montaña',
        description: 'Dividen un desnivel vertical pronunciado en recorridos inclinados manejables.',
        mechanismNote: 'Planos inclinados escalonados o en zigzag',
      },
    ],
    practiceTitle: 'Elige la mejor rampa',
    practiceInstructions: 'Analiza cómo cambia el esfuerzo según la inclinación y longitud de la rampa.',
    practiceItems: [
      {
        id: 'pi-p1',
        prompt: 'Debes subir un barril de 100 kg a una tarima de 1 metro de alto. ¿Con cuál rampa harás MENOS esfuerzo?',
        options: ['Rampa de 2 metros de largo', 'Rampa de 5 metros de largo', 'Levantándolo directo sin rampa'],
        correctIndex: 1,
        feedback: '¡Exacto! A mayor longitud de la rampa para la misma altura, menor es el ángulo y menor la fuerza requerida.',
      },
      {
        id: 'pi-p2',
        prompt: 'Si duplicas la altura de una rampa manteniendo la misma longitud, la fuerza necesaria para subir el objeto:',
        options: ['Disminuye a la mitad', 'Se duplica', 'Permanece igual'],
        correctIndex: 1,
        feedback: '¡Correcto! Al aumentar la altura sin alargar la rampa, la pendiente se vuelve más empinada y exige el doble de fuerza.',
      },
      {
        id: 'pi-p3',
        prompt: '¿Cuál de los siguientes objetos cotidianos aplica el principio del plano inclinado?',
        options: ['Un tobogán o resbaladero de parque', 'Una pelota de fútbol', 'Un imán de nevera'],
        correctIndex: 0,
        feedback: '¡Muy bien! El tobogán es una superficie inclinada que transforma la altura en deslizamiento gradual.',
      },
    ],
    quiz: [
      {
        id: 'pi-q1',
        moduleId: 'plano-inclinado',
        prompt: '¿Qué sucede cuando haces una rampa más larga para subir a la misma altura?',
        options: [
          'El ángulo aumenta y cuesta más trabajo empujar',
          'Disminuye la fuerza necesaria aunque recorras más distancia',
          'El objeto se vuelve más pesado',
          'Desaparece la fricción por completo',
        ],
        correctIndex: 1,
        explanation: 'Un plano inclinado más largo reduce la pendiente y disminuye la fuerza necesaria, intercambiando fuerza por distancia.',
      },
      {
        id: 'pi-q2',
        moduleId: 'plano-inclinado',
        prompt: 'Si una rampa mide 4 metros de largo y alcanza 1 metro de altura, ¿qué ventaja mecánica ideal ofrece?',
        options: ['Ventaja de 4 (requiere 1/4 del peso)', 'Ventaja de 1', 'Ventaja de 8', 'Ninguna ventaja'],
        correctIndex: 0,
        explanation: 'La ventaja mecánica ideal del plano inclinado es Longitud / Altura = 4 / 1 = 4.',
      },
      {
        id: 'pi-q3',
        moduleId: 'plano-inclinado',
        prompt: '¿Por qué las vías en las montañas tienen forma de serpentín o zigzag?',
        options: [
          'Para alargar el recorrido y reducir la pendiente para los vehículos',
          'Para gastar más combustible',
          'Porque los ingenieros olvidaron usar una regla',
          'Para hacer que los carros vayan más rápido hacia arriba',
        ],
        correctIndex: 0,
        explanation: 'Al alargar el camino en zigzag, la inclinación es mucho menor y los motores pueden subir sin atascarse.',
      },
    ],
  },
  {
    id: 'cuna',
    number: 5,
    title: 'La Cuña',
    shortTitle: 'La Cuña',
    subtitle: 'Transforma un golpe hacia adelante en dos potentes fuerzas que separan o cortan.',
    discoverHook:
      '¿Cómo puede un hacha de metal dividir un tronco grueso con un solo golpe? La forma triangular de su filo concentra y multiplica la fuerza hacia los lados.',
    discoverQuestion:
      '¿Qué tienen en común un cuchillo de cocina, un clavo y un tope para puerta?',
    concepts: [
      {
        title: '¿Qué es una cuña?',
        summary:
          'Es una máquina simple formada por una pieza triangular de borde afilado que se introduce entre dos objetos o dentro de un material para dividirlo, cortarlo o sujetarlo.',
      },
      {
        title: 'Relación con el plano inclinado',
        summary:
          'Una cuña equivale a dos planos inclinados unidos por su base. A diferencia de la rampa fija, la cuña se mueve para impulsar el material hacia los costados.',
      },
      {
        title: 'Transformación de la fuerza',
        summary:
          'Cuando aplicas una fuerza hacia abajo o hacia adelante sobre la base ancha de la cuña, sus caras inclinadas generan dos fuerzas laterales muy intensas perpendiculares a sus lados.',
        keyFormulaOrRule: 'Cuña más delgada y larga = Mayor capacidad de penetración y corte',
      },
    ],
    examples: [
      {
        name: 'Hacha y cincel',
        description: 'Concentran la fuerza de un golpe en un filo angosto para partir madera o piedra.',
        mechanismNote: 'Cuña doble de impacto',
      },
      {
        name: 'Cuchillo y tijeras',
        description: 'Sus hojas afiladas son cuñas muy delgadas que separan fibras al avanzar.',
        mechanismNote: 'Cuña de corte preciso',
      },
      {
        name: 'Clavo y tope de puerta',
        description: 'El clavo separa fibras de madera al entrar; el tope genera fricción bloqueando la puerta.',
        mechanismNote: 'Cuña de penetración y sujeción',
      },
    ],
    practiceTitle: 'Analiza el poder de la cuña',
    practiceInstructions: 'Responde cómo influye la geometría de la cuña en su funcionamiento.',
    practiceItems: [
      {
        id: 'cun-p1',
        prompt: 'Una cuña se puede describir geométricamente como:',
        options: [
          'Dos planos inclinados unidos espalda con espalda',
          'Una rueda sin eje',
          'Un resorte comprimido',
        ],
        correctIndex: 0,
        feedback: '¡Correcto! Al unir dos planos inclinados formando un filo, creas una cuña móvil.',
      },
      {
        id: 'cun-p2',
        prompt: 'Si comparas dos cuchillos con la misma fuerza de empuje, ¿cuál corta con menor esfuerzo?',
        options: [
          'El de hoja muy gruesa y ángulo abierto',
          'El de filo muy fino y ángulo agudo',
          'Ambos cortan exactamente igual',
        ],
        correctIndex: 1,
        feedback: '¡Bien! Un ángulo más agudo ofrece mayor ventaja mecánica y concentra la presión en un área mínima.',
      },
      {
        id: 'cun-p3',
        prompt: 'Cuando golpeas un cincel hacia abajo sobre una piedra, las caras inclinadas empujan la piedra:',
        options: ['Solo hacia arriba', 'Hacia los lados, separando el material', 'En círculos'],
        correctIndex: 1,
        feedback: '¡Exacto! La cuña redirige la fuerza longitudinal hacia fuerzas laterales expansivas.',
      },
    ],
    quiz: [
      {
        id: 'cun-q1',
        moduleId: 'cuna',
        prompt: '¿De qué máquina simple deriva directamente la cuña?',
        options: ['De la polea móvil', 'Del plano inclinado', 'Del engranaje recto', 'Del volante'],
        correctIndex: 1,
        explanation: 'La cuña está formada por uno o dos planos inclinados móviles diseñados para penetrar y separar materiales.',
      },
      {
        id: 'cun-q2',
        moduleId: 'cuna',
        prompt: '¿Qué transformación de fuerza realiza un hacha al caer sobre un tronco?',
        options: [
          'Convierte una fuerza vertical en dos fuerzas laterales que abren la madera',
          'Convierte movimiento lateral en calor eléctrico',
          'Reduce la fuerza a cero',
          'Solo sirve para medir la madera',
        ],
        correctIndex: 0,
        explanation: 'La forma en V de la cuña desvía la fuerza descendente hacia ambos lados para vencer la unión de las fibras.',
      },
      {
        id: 'cun-q3',
        moduleId: 'cuna',
        prompt: '¿Cuál grupo contiene únicamente ejemplos de cuñas?',
        options: [
          'Hacha, clavo, cuchillo y cincel',
          'Polea, bicicleta, balancín y rampa',
          'Reloj, volante, llanta y tornillo',
          'Ascensor, grúa, tuerca y resorte',
        ],
        correctIndex: 0,
        explanation: 'Hachas, clavos, cuchillos y cinceles utilizan bordes en cuña para separar, penetrar o cortar.',
      },
    ],
  },
  {
    id: 'tornillo',
    number: 6,
    title: 'El Tornillo',
    shortTitle: 'El Tornillo',
    subtitle: 'Convierte un movimiento giratorio continuo en un avance lineal poderoso.',
    discoverHook:
      'Con solo girar una llave o una manivela pequeña, un gato de tornillo puede levantar un automóvil entero de más de una tonelada.',
    discoverQuestion:
      '¿Qué ocurriría si tomaras un plano inclinado de papel largo y lo enrollaras alrededor de un lápiz?',
    concepts: [
      {
        title: '¿Qué es un tornillo?',
        summary:
          'Es un cilindro con un surco helicoidal llamado rosca o filete que lo rodea. Al girarlo, el tornillo avanza en línea recta o ejerce una enorme presión de sujeción.',
      },
      {
        title: 'Relación con el plano inclinado',
        summary:
          'La rosca de un tornillo es literalmente un plano inclinado muy largo enrollado alrededor de un eje cilíndrico.',
        keyFormulaOrRule: '1 vuelta completa = Avance lineal igual a 1 paso de rosca',
      },
      {
        title: 'El paso de rosca y la fuerza',
        summary:
          'El paso es la distancia entre dos crestas vecinas de la rosca. Un paso fino (roscas muy juntas) avanza lento pero multiplica muchísimo la fuerza de apriete o elevación.',
      },
    ],
    examples: [
      {
        name: 'Tornillos y tuercas de ensamblaje',
        description: 'Unen piezas de madera o metal con gran firmeza y permiten desarmarlas luego.',
        mechanismNote: 'Conversión giro → sujeción lineal',
      },
      {
        name: 'Gato mecánico de tornillo',
        description: 'Convierte las vueltas de una manivela en fuerza vertical para levantar vehículos.',
        mechanismNote: 'Alta multiplicación de fuerza',
      },
      {
        name: 'Prensa de banco y tapas roscadas',
        description: 'Aprietan objetos en el taller o sellan botellas herméticamente al girar.',
        mechanismNote: 'Rosca helicoidal de precisión',
      },
    ],
    practiceTitle: 'Comprende la rosca y el avance',
    practiceInstructions: 'Resuelve estas situaciones sobre el paso de rosca y el movimiento del tornillo.',
    practiceItems: [
      {
        id: 'tor-p1',
        prompt: 'Un tornillo tiene un paso de rosca de 2 mm. Si le das 5 vueltas completas, ¿cuánto habrá avanzado en línea recta?',
        options: ['2 mm', '10 mm (1 cm)', '25 mm'],
        correctIndex: 1,
        feedback: '¡Excelente! Cada vuelta avanza 1 paso (2 mm). En 5 vueltas avanza 5 × 2 = 10 mm.',
      },
      {
        id: 'tor-p2',
        prompt: 'Si enrollas un triángulo rectángulo (plano inclinado) alrededor de un cilindro, la hipotenusa forma:',
        options: ['Una polea fija', 'La rosca helicoidal de un tornillo', 'Un engranaje cónico'],
        correctIndex: 1,
        feedback: '¡Exacto! El tornillo es un plano inclinado enrollado en espiral.',
      },
      {
        id: 'tor-p3',
        prompt: 'Para levantar un objeto muy pesado con menor esfuerzo usando un tornillo, conviene elegir una rosca:',
        options: [
          'Con paso muy fino (vueltas muy juntas)',
          'Con paso gigantesco (muy separadas)',
          'Sin rosca (lisa)',
        ],
        correctIndex: 0,
        feedback: '¡Correcto! Una rosca más fina equivale a un plano inclinado más largo y suave, lo que multiplica más la fuerza.',
      },
    ],
    quiz: [
      {
        id: 'tor-q1',
        moduleId: 'tornillo',
        prompt: '¿Qué transformación de movimiento realiza un tornillo o prensa de banco?',
        options: [
          'Movimiento lineal en movimiento eléctrico',
          'Movimiento giratorio (circular) en desplazamiento lineal con gran fuerza',
          'Movimiento aleatorio en reposo',
          'No transforma ningún movimiento',
        ],
        correctIndex: 1,
        explanation: 'Al girar la cabeza del tornillo o la manivela de una prensa, la rosca convierte ese giro en avance recto.',
      },
      {
        id: 'tor-q2',
        moduleId: 'tornillo',
        prompt: '¿Cómo se llama la distancia que avanza un tornillo al dar una vuelta completa?',
        options: ['Paso de rosca', 'Fulcro', 'Garganta', 'Diámetro exterior'],
        correctIndex: 0,
        explanation: 'El paso de rosca es la distancia entre dos filetes consecutivos y equivale al avance por revolución.',
      },
      {
        id: 'tor-q3',
        moduleId: 'tornillo',
        prompt: '¿Cuál máquina utiliza un tornillo para multiplicar nuestra fuerza y levantar algo muy pesado?',
        options: ['Un balancín', 'Un gato mecánico de automóvil', 'Un cuchillo de sierra', 'Una polea simple'],
        correctIndex: 1,
        explanation: 'El gato de tornillo convierte muchas vueltas suaves de la manivela en un ascenso lento pero sumamente potente.',
      },
    ],
  },
  {
    id: 'ruedas-ejes',
    number: 7,
    title: 'Ruedas y Ejes',
    shortTitle: 'Ruedas y Ejes',
    subtitle: 'Reduce la fricción y amplifica el giro conectando radios diferentes.',
    discoverHook:
      'Sin la invención de la rueda unida a un eje, transportar cargas pesadas o girar el timón de un barco sería agotador.',
    discoverQuestion:
      '¿Por qué es mucho más fácil girar el volante ancho de un carro o una perilla grande que intentar girar directamente la barra del eje?',
    concepts: [
      {
        title: '¿Qué es el mecanismo rueda-eje?',
        summary:
          'Consiste en una rueda (o manivela) grande unida rígidamente a un cilindro más delgado llamado eje. Ambos giran juntos al mismo tiempo y dan el mismo número de vueltas.',
      },
      {
        title: 'Relación entre rueda y eje',
        summary:
          'Como la rueda tiene mayor radio que el eje, al aplicar una fuerza pequeña en el borde exterior de la rueda, el eje produce una fuerza giratoria (torque) mucho mayor.',
        keyFormulaOrRule: 'Ventaja Mecánica = Radio de la rueda / Radio del eje',
      },
      {
        title: 'Dos modos de uso',
        summary:
          '1) Si aplicas fuerza en la rueda grande, multiplicas la fuerza en el eje (torno, destornillador, volante). 2) Si aplicas fuerza en el eje, multiplicas la velocidad en el borde de la rueda (bicicleta, ventilador).',
      },
    ],
    examples: [
      {
        name: 'Volante de automóvil y manija de puerta',
        description: 'Un giro suave en el aro exterior mueve con fuerza el mecanismo interno.',
        mechanismNote: 'Fuerza aplicada en la rueda → mayor torque en el eje',
      },
      {
        name: 'Torno de pozo con manivela',
        description: 'El brazo de la manivela traza un círculo amplio para enrollar la cuerda en un cilindro delgado.',
        mechanismNote: 'Elevación de baldes con menor esfuerzo',
      },
      {
        name: 'Ruedas de carretilla y bicicleta',
        description: 'Eliminan la fricción de arrastre y multiplican la distancia recorrida por cada giro del eje.',
        mechanismNote: 'Desplazamiento eficiente',
      },
    ],
    practiceTitle: 'Experimenta con rueda y eje',
    practiceInstructions: 'Decide qué ocurre al variar el tamaño de la rueda respecto al eje.',
    practiceItems: [
      {
        id: 'rue-p1',
        prompt: 'El mango grueso de un destornillador funciona como la "rueda" y la varilla metálica como el "eje". Si el mango es más ancho:',
        options: [
          'Necesitas menos fuerza en tu mano para apretar el tornillo',
          'Necesitas mucha más fuerza',
          'El tornillo gira al revés',
        ],
        correctIndex: 0,
        feedback: '¡Exacto! Aumentar el radio donde agarras (la rueda) multiplica el torque sobre el eje.',
      },
      {
        id: 'rue-p2',
        prompt: 'Un torno tiene una manivela de 30 cm de radio y un tambor (eje) de 10 cm de radio. Su ventaja mecánica es:',
        options: ['3 (reduce el esfuerzo a una tercera parte)', '20', '0.33'],
        correctIndex: 0,
        feedback: '¡Muy bien! Radio rueda / Radio eje = 30 / 10 = 3.',
      },
      {
        id: 'rue-p3',
        prompt: '¿Qué pasa si quitas la perilla redonda de una puerta y tratas de girar solo el pasador cuadrado pequeño con tus dedos?',
        options: [
          'Es mucho más difícil porque perdiste el brazo de radio de la rueda',
          'Es más fácil que con la perilla',
          'No cambia en nada el esfuerzo',
        ],
        correctIndex: 0,
        feedback: '¡Correcto! Sin la perilla (rueda), el radio se reduce casi a cero y pierdes toda la ventaja mecánica.',
      },
    ],
    quiz: [
      {
        id: 'rue-q1',
        moduleId: 'ruedas-ejes',
        prompt: 'En un sistema rueda y eje donde ambos están unidos rígidamente, ¿cuál gira más vueltas por minuto?',
        options: [
          'La rueda siempre da más vueltas',
          'El eje siempre da más vueltas',
          'Ambos dan exactamente el mismo número de vueltas al mismo tiempo',
          'Ninguno gira',
        ],
        correctIndex: 2,
        explanation: 'Al estar unidos rígidamente, rueda y eje completan una vuelta juntos, pero el borde de la rueda recorre una circunferencia mayor.',
      },
      {
        id: 'rue-q2',
        moduleId: 'ruedas-ejes',
        prompt: '¿Cómo se logra multiplicar la fuerza en un torno manual de pozo?',
        options: [
          'Haciendo que el brazo de la manivela (rueda) sea mucho más grande que el radio del cilindro (eje)',
          'Haciendo el cilindro gigante y la manivela diminuta',
          'Quitando la cuerda',
          'Pintando la rueda de azul',
        ],
        correctIndex: 0,
        explanation: 'A mayor diferencia entre el radio de la manivela y el radio del eje, mayor será la multiplicación de la fuerza.',
      },
      {
        id: 'rue-q3',
        moduleId: 'ruedas-ejes',
        prompt: '¿En cuál ejemplo aplicamos fuerza en el eje para obtener mayor velocidad en el borde de la rueda?',
        options: [
          'Un destornillador apretando un tornillo',
          'La rueda trasera de una bicicleta impulsada desde el eje/piñón',
          'El volante de un camión',
          'Una llave de paso de agua',
        ],
        correctIndex: 1,
        explanation: 'En la bicicleta, el piñón en el eje hace girar la llanta grande, logrando avanzar mucha distancia por vuelta.',
      },
    ],
  },
  {
    id: 'engranajes',
    number: 8,
    title: 'Engranajes y Mecanismos de Transmisión',
    shortTitle: 'Engranajes y Transmisión',
    subtitle: 'Transmite rotación sin deslizamiento, invierte sentidos y controla velocidades.',
    discoverHook:
      'Dentro de un reloj mecánico, una caja de cambios o un molino, decenas de ruedas dentadas bailan en perfecta sincronía.',
    discoverQuestion:
      'Cuando dos engranajes están engranados directamente, ¿en qué dirección gira el segundo respecto al primero?',
    concepts: [
      {
        title: '¿Qué son los engranajes?',
        summary:
          'Son ruedas con dientes tallados que encajan entre sí para transmitir movimiento circular y fuerza entre ejes sin resbalar. La rueda que empuja es la motriz y la que recibe es la conducida.',
      },
      {
        title: 'Engranajes rectos vs. Engranajes cónicos',
        summary:
          'Los engranajes rectos conectan ejes paralelos. Los engranajes cónicos tienen dientes en cono y transmiten movimiento entre ejes que se cruzan (generalmente a 90°).',
      },
      {
        title: 'Relación de transmisión y sentido de giro',
        summary:
          'Dos engranajes en contacto siempre giran en sentidos opuestos. Si un engranaje pequeño mueve uno grande, disminuye la velocidad pero aumenta la fuerza (torque).',
        keyFormulaOrRule: 'N1 × Z1 = N2 × Z2   |   Relación i = Z2 / Z1',
      },
      {
        title: 'Cadenas-piñones y Correas-poleas',
        summary:
          'Permiten transmitir movimiento entre ejes separados a distancia. A diferencia de los engranajes directos, tanto con cadena como con correa abierta ambos ejes giran en el MISMO sentido.',
      },
    ],
    examples: [
      {
        name: 'Relojes mecánicos',
        description: 'Trenes de engranajes rectos reducen y sincronizan las vueltas para segundos, minutos y horas.',
        mechanismNote: 'Precisión en relación de transmisión',
      },
      {
        name: 'Transmisión de bicicleta',
        description: 'Plato delantero, cadena y piñón trasero permiten cambiar velocidad o fuerza al subir lomas.',
        mechanismNote: 'Cadena y piñones (mismo sentido de giro)',
      },
      {
        name: 'Batidora manual o taladro',
        description: 'Cambian el eje de giro horizontal de la manivela al eje vertical de las aspas.',
        mechanismNote: 'Engranajes cónicos a 90°',
      },
    ],
    practiceTitle: 'Predice el giro y la velocidad',
    practiceInstructions: 'Aplica la relación de transmisión (Z = número de dientes) para resolver cada reto.',
    practiceItems: [
      {
        id: 'eng-p1',
        prompt: 'El engranaje motriz tiene 12 dientes y mueve a uno conducido de 24 dientes. Si el motriz gira a 100 RPM, el conducido girará a:',
        options: ['200 RPM (el doble de rápido)', '50 RPM (la mitad de rápido, con el doble de fuerza)', '100 RPM'],
        correctIndex: 1,
        feedback: '¡Exacto! Como el conducido tiene el doble de dientes (24 vs 12), gira a la mitad de velocidad (50 RPM) pero con el doble de torque.',
      },
      {
        id: 'eng-p2',
        prompt: 'En un tren de 3 engranajes rectos en fila (A → B → C), si el engranaje A gira en sentido horario, ¿cómo gira el C?',
        options: ['Sentido antihorario', 'Sentido horario (el mismo que A)', 'No puede girar'],
        correctIndex: 1,
        feedback: '¡Muy bien! A (horario) invierte a B (antihorario), y B vuelve a invertir a C (horario).',
      },
      {
        id: 'eng-p3',
        prompt: 'En una bicicleta, el plato delantero gira hacia adelante (horario). Gracias a la cadena, ¿en qué sentido gira el piñón trasero?',
        options: ['En el mismo sentido (horario)', 'En sentido contrario (antihorario)', 'Se bloquea'],
        correctIndex: 0,
        feedback: '¡Correcto! La transmisión por cadena o correa abierta mantiene el mismo sentido de giro en ambas ruedas.',
      },
    ],
    quiz: [
      {
        id: 'eng-q1',
        moduleId: 'engranajes',
        prompt: '¿Qué tipo de engranajes se usan cuando los ejes se cruzan en ángulo recto (90°), como en una batidora manual?',
        options: ['Engranajes cónicos', 'Poleas planas', 'Tornillos simples', 'Cuñas dobles'],
        correctIndex: 0,
        explanation: 'Los engranajes cónicos tienen dientes inclinados en forma de cono que permiten transmitir el giro a 90 grados.',
      },
      {
        id: 'eng-q2',
        moduleId: 'engranajes',
        prompt: 'Si un engranaje pequeño (10 dientes) impulsa a uno grande (30 dientes), el sistema funciona como:',
        options: [
          'Un reductor de velocidad que aumenta la fuerza (torque)',
          'Un multiplicador de velocidad que reduce la fuerza',
          'Un freno absoluto',
          'Una palanca de tercer género',
        ],
        correctIndex: 0,
        explanation: 'El engranaje pequeño debe dar 3 vueltas para que el grande dé 1: baja la velocidad a 1/3, pero multiplica el torque por 3.',
      },
      {
        id: 'eng-q3',
        moduleId: 'engranajes',
        prompt: '¿Qué ventaja tienen las cadenas y correas frente a dos engranajes acoplados directamente?',
        options: [
          'Pueden transmitir movimiento entre ejes separados a cierta distancia',
          'No necesitan ruedas para funcionar',
          'Siempre duplican el peso',
          'Solo funcionan sin electricidad',
        ],
        correctIndex: 0,
        explanation: 'Las cadenas con piñones y correas con poleas permiten conectar ejes distantes conservando el sentido de giro.',
      },
    ],
  },
];
