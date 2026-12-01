/*
  Listas del recorrido de levantamiento de Grado.
  Cada área tiene renglones de cuatro tipos:
    f = foto, p = pregunta, m = medición, c = cierre (solo casilla)
  Un área con "repeat" se puede agregar varias veces (un cuarto de máquinas, una planta);
  "add" y "remove" son los textos de sus botones.
  El "id" de cada renglón se usa para nombrar las fotos al exportar: no lo cambies
  en una lista que ya tenga visitas guardadas.
*/
window.LISTAS = {
  hotel: {
    label: 'Hotel',
    areas: [
      { id: 'adm', title: 'Administración', hint: 'Al llegar.', items: [
        { k: 'f', id: 'recibo-gas', t: 'Recibo de gas, el último' },
        { k: 'f', id: 'recibo-cfe', t: 'Recibo de CFE, el último' },
        { k: 'p', id: 'quien-recibos', t: '¿Quién me puede mandar 12 meses de gas, CFE y ocupación? Nombre y correo' },
        { k: 'p', id: 'habitaciones', t: 'Habitaciones, ocupación promedio y meses de temporada alta' },
        { k: 'p', id: 'gas-proveedor', t: 'Gas: ¿quién es el proveedor, el tanque es propio o en comodato, llega gas natural a la zona?' },
        { k: 'p', id: 'cambios', t: '¿Hay cambio de equipos o remodelación en los próximos 2 años? ¿Quién aprueba?' }
      ]},
      { id: 'acs', title: 'Cuarto de agua caliente', repeat: true, add: 'Agregar otro cuarto', remove: 'Quitar este cuarto', labelHint: 'Nombre o ubicación, ej. Torre A', hint: 'Uno por cada cuarto de máquinas. Antes de entrar, foto del letrero de la puerta.', items: [
        { k: 'f', id: 'rotulo', t: 'Letrero o rótulo del cuarto' },
        { k: 'f', id: 'cuarto', t: 'Cuarto completo desde la puerta' },
        { k: 'f', id: 'placas-calderas', t: 'Placas de calderas' },
        { k: 'f', id: 'tanques', t: 'Tanques y su placa' },
        { k: 'f', id: 'termometros', t: 'Termómetros o pantallas de calderas y tanques' },
        { k: 'f', id: 'medidor-gas', t: 'Medidor de gas con su lectura' },
        { k: 'f', id: 'tuberia', t: 'Recorrido de la tubería' },
        { k: 'p', id: 'usuarios', t: '¿A qué edificios y usos da agua caliente este cuarto: habitaciones, cocinas, lavandería, spa, albercas?' },
        { k: 'p', id: 'medidor-propio', t: '¿Este cuarto tiene medidor de gas propio o lo comparte con otros equipos?' },
        { k: 'p', id: 'circuitos', t: '¿Cuántos circuitos o zonas de presión hay?' },
        { k: 'p', id: 'pico', t: '¿A qué hora es el pico de agua caliente? ¿Ha habido quejas de agua fría?' },
        { k: 'm', id: 'temperaturas', t: 'Temperatura de calderas y tanques; ¿hacen choque térmico?' },
        { k: 'f', id: 'croquis', t: 'Croquis que te dibuje mantenimiento en una hoja' }
      ]},
      { id: 'fria', title: 'Planta de agua helada', repeat: true, add: 'Agregar otra planta', remove: 'Quitar esta planta', labelHint: 'Nombre o ubicación, ej. Planta norte', hint: 'La pantalla del chiller vale más que cualquier pregunta.', items: [
        { k: 'f', id: 'placa-chiller', t: 'Placa del chiller' },
        { k: 'f', id: 'pantalla-chiller', t: 'Pantalla del chiller o del BMS con suministro y retorno' },
        { k: 'f', id: 'cabezal-retorno', t: 'Cabezal de retorno de agua helada' },
        { k: 'f', id: 'torre', t: 'Torre de enfriamiento, si hay' },
        { k: 'm', id: 'sum-ret', t: 'Suministro y retorno de hoy (°C), de la pantalla' },
        { k: 'p', id: 'noche-invierno', t: '¿Cuántos chillers operan de noche y en invierno, y a qué carga? ¿Se apaga la planta algún mes?' },
        { k: 'p', id: 'bms-planos', t: '¿Tienen BMS con históricos? ¿Planos de aire acondicionado e hidráulica?' }
      ]},
      { id: 'alb', title: 'Alberca o jacuzzi', repeat: true, add: 'Agregar otra alberca o jacuzzi', remove: 'Quitar esta alberca o jacuzzi', labelHint: 'Nombre, ej. Alberca principal, Jacuzzi adultos', hint: 'Una por cada alberca o jacuzzi. Si el cuarto de filtrado es compartido, fotografíalo una vez y en las demás márcalo como no aplica.', items: [
        { k: 'f', id: 'albercas', t: 'Alberca o jacuzzi, 2 o 3 ángulos' },
        { k: 'f', id: 'filtrado', t: 'Cuarto de filtrado y calentadores' },
        { k: 'f', id: 'placa-bomba', t: 'Placa de la bomba de filtración' },
        { k: 'p', id: 'operacion', t: '¿Qué temperatura, de qué hora a qué hora calientan, en qué temporada, y la cubierta se pone de verdad?' },
        { k: 'm', id: 'medidas', t: 'Largo, ancho y profundidad, si no hay plano' }
      ]},
      { id: 'ele', title: 'Eléctrico y ubicación', hint: '', items: [
        { k: 'f', id: 'tablero', t: 'Tablero e interruptor principal' },
        { k: 'f', id: 'transformador', t: 'Placa del transformador' },
        { k: 'p', id: 'donde', t: 'Si pusieran un equipo nuevo, ¿dónde lo pondrían ustedes?' },
        { k: 'f', id: 'ubicacion', t: 'Lugar propuesto, con una persona parada como escala' },
        { k: 'm', id: 'espacio', t: 'Espacio disponible (largo × ancho) y distancia al cuarto' }
      ]},
      { id: 'fin', title: 'Antes de irte', hint: 'Lo mínimo para no salir con las manos vacías.', noteLabel: 'Acuerdos y siguiente paso', items: [
        { k: 'c', id: 'recibos', t: 'Foto de un recibo de gas y uno de CFE' },
        { k: 'c', id: 'contacto', t: 'Nombre y correo de quien manda los 12 meses' },
        { k: 'c', id: 'fecha', t: 'Fecha comprometida para que los manden' }
      ]}
    ]
  },

  club: {
    label: 'Club',
    areas: [
      { id: 'adm', title: 'Oficina', hint: 'Al llegar.', items: [
        { k: 'f', id: 'recibo-gas', t: 'Recibo de gas, el último' },
        { k: 'f', id: 'recibo-cfe', t: 'Recibo de CFE, el último' },
        { k: 'p', id: 'quien-recibos', t: '¿Quién me puede mandar 12 meses de gas y CFE? Nombre y correo' },
        { k: 'p', id: 'decide', t: '¿Quién decide: gerente, consejo o asamblea? ¿Cuántos socios activos?' },
        { k: 'p', id: 'mapa-gas', t: '¿Qué alimenta cada tanque o medidor de gas: alberca, regaderas, vapor, cocina?' },
        { k: 'p', id: 'gas-proveedor', t: 'Gas: ¿quién es el proveedor, el tanque es propio o en comodato, hay consumo mínimo?' }
      ]},
      { id: 'alb', title: 'Alberca o jacuzzi', repeat: true, add: 'Agregar otra alberca o jacuzzi', remove: 'Quitar esta alberca o jacuzzi', labelHint: 'Nombre, ej. Alberca techada, Chapoteadero', hint: 'Una por cada alberca, chapoteadero o jacuzzi.', items: [
        { k: 'f', id: 'albercas', t: 'Alberca o jacuzzi, 2 o 3 ángulos' },
        { k: 'p', id: 'temp-horario', t: 'Temperatura actual y deseada, horario de uso y de calentamiento' },
        { k: 'p', id: 'cubierta', t: 'Cubierta: pregúntale a mantenimiento si la ponen todas las noches, de qué tipo es y en qué estado está' },
        { k: 'm', id: 'medidas', t: 'Largo, ancho y profundidad mínima y máxima, si no hay plano' },
        { k: 'm', id: 'nave', t: 'Si es techada: temperatura y humedad de la nave; ¿hay extracción o ventanas?' }
      ]},
      { id: 'vest', title: 'Vestidores y vapor', hint: '', items: [
        { k: 'p', id: 'usuarios', t: '¿Cuántos usuarios se bañan al día y a qué hora es el pico?' },
        { k: 'f', id: 'tanques', t: 'Tanques de agua caliente y su placa' },
        { k: 'm', id: 'temp-tanque', t: 'Temperatura del tanque, de termómetro o pantalla' },
        { k: 'p', id: 'vapor', t: '¿Hay vapor? Cuántos cuartos, de qué medida y cuántas horas encendidos al día' },
        { k: 'f', id: 'equipo-vapor', t: 'Generadores o caldera de vapor y su placa' }
      ]},
      { id: 'cm', title: 'Cuarto de máquinas', repeat: true, add: 'Agregar otro cuarto', remove: 'Quitar este cuarto', labelHint: 'Nombre o ubicación, ej. Alberca techada', hint: 'Uno por cada cuarto de máquinas.', items: [
        { k: 'f', id: 'cuarto', t: 'Letrero y cuarto completo desde la puerta' },
        { k: 'f', id: 'placas', t: 'Placas de calderas y bombas' },
        { k: 'f', id: 'medidor-gas', t: 'Medidor de gas con su lectura' },
        { k: 'f', id: 'filtrado', t: 'Cuarto de filtrado y placa de la bomba' },
        { k: 'p', id: 'que-calienta', t: '¿Qué calienta cada caldera: alberca, regaderas, vapor o calefacción?' },
        { k: 'f', id: 'croquis', t: 'Croquis que te dibuje mantenimiento en una hoja' }
      ]},
      { id: 'ele', title: 'Eléctrico y ubicación', hint: '', items: [
        { k: 'f', id: 'tablero', t: 'Tablero e interruptor principal' },
        { k: 'f', id: 'transformador', t: 'Placa del transformador' },
        { k: 'p', id: 'donde', t: '¿Dónde pondrían ustedes un equipo nuevo? ¿Se vería o se oiría desde áreas de socios?' },
        { k: 'f', id: 'ubicacion', t: 'Lugar propuesto, con una persona parada como escala' },
        { k: 'm', id: 'espacio', t: 'Espacio disponible (largo × ancho) y distancia al cuarto' }
      ]},
      { id: 'fin', title: 'Antes de irte', hint: 'Lo mínimo para no salir con las manos vacías.', noteLabel: 'Acuerdos y siguiente paso', items: [
        { k: 'c', id: 'recibos', t: 'Foto de un recibo de gas y uno de CFE' },
        { k: 'c', id: 'contacto', t: 'Nombre y correo de quien manda los 12 meses' },
        { k: 'c', id: 'fecha', t: 'Fecha comprometida para que los manden' }
      ]}
    ]
  }
};
