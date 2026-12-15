/* ✏️ AQUÍ EDITAS TODO LO PERSONAL */
window.CONFIG={
 nombre:'Liliana',
 inicio:'2026-12-14',   // fecha de la puerta 1. Cada puerta siguiente = un día después.
 fechaPrueba:null,      // ⚡ PRUEBA RÁPIDA: pon '2027-01-06' para ver todo y cómo termina. Déjalo en null al entregarlo.
 reproducirAlAbrir:true,    // true = la canción del día empieza a sonar sola al abrir la puerta
 descargarAlEscuchar:false,  // true = al tocar "Escuchar" también se descarga la canción automáticamente
 atrasados:true,        // true = si un día no entró, puede abrir las puertas que se saltó
 cartaFinal:`Mi {nombre}:

Hoy llegaron los Reyes, pero el mejor regalo ya lo tenía desde hace tiempo: tú.

Abrí cada una de estas puertas pensando en cómo hacerte sonreír, en cómo decirte lo que a veces no me sale decir.

Gracias por cada risa, cada abrazo y cada día. Que este año nos encuentre juntos, más enamorados y más nosotros.

Te amo, {nombre}. ♥`,
 /* Cada día: d(mensaje, canción, artista, dedicatoria, especial?)
    Las canciones se buscan solas en FVM/canciones/dia01.mp3 … dia24.mp3 (puerta 1 = 14 dic).
    Opcional dentro del objeto: foto:'img/mi_foto.jpg', video:'img/mi_video.mp4', audio:'FVM/otra.mp3', link:'https://...' (botón extra) */
 dias:(()=>{const d=(msg,titulo,artista,dedica,especial)=>({msg,titulo,artista,dedica,especial});return[
  d('Hoy empieza nuestro camino a Reyes. Cada día habrá una puerta, una canción y algo mío para ti.','Perfect','Ed Sheeran','Para empezar bailando contigo.'),
  d('Hay personas que llegan y ordenan el mundo. Tú llegaste y le pusiste música.','Eres tú','Mocedades','Porque eres tú, y siempre fuiste tú.'),
  d('Si pudiera elegir el clima de mi vida, sería este: frío afuera y tú a mi lado.','Let It Snow! Let It Snow! Let It Snow!','Dean Martin','Para que nunca falte calor, aunque nieve.'),
  d('Te elegiría en cualquier versión de mi historia.','A Thousand Years','Christina Perri','Te esperaría mil años, pero qué bueno que no hizo falta.'),
  d('Pídeme lo que quieras esta Navidad; yo ya tengo lo que más quería.','Mistletoe','Justin Bieber','Para robarte un beso donde sea.'),
  d('Contigo, la rutina se vuelve mi parte favorita del día.','Mi persona favorita','Alejandro Sanz y Camilo','Porque eso eres: mi persona favorita.'),
  d('Hoy quiero abrazarte tan fuerte que se te olvide el frío.','Winter Wonderland','Ella Fitzgerald','Para caminar juntos en cualquier invierno.'),
  d('Me encanta quien soy cuando estoy contigo.','All of Me','John Legend','Porque te amo con todo lo que soy.'),
  d('Mi lugar favorito del mundo no está en ningún mapa: está donde estás tú.','Contigo aprendí','Armando Manzanero','Porque contigo aprendí lo que es amar de verdad.'),
  d('Las lucecitas de diciembre no brillan tanto como tú.','Photograph','Ed Sheeran','Para guardar cada momento contigo.'),
  d('Nochebuena. Hoy agradezco una sola cosa: que la vida me cruzó contigo.','Everything','Michael Bublé','Porque esta noche, y siempre, eres todo para mí.',true),
  d('Feliz Navidad, mi amor. Ojalá hoy sientas todo lo que te quiero, aunque las palabras no alcancen.','All I Want for Christmas Is You','Mariah Carey','Porque todo lo que quiero eres tú.',true),
  d('Después de la Navidad, lo que más quiero es seguir teniéndote.','Can\'t Help Falling in Love','Elvis Presley','Porque no puedo evitar enamorarme de ti.'),
  d('Gracias por cuidarme incluso cuando no me doy cuenta.','Better Together','Jack Johnson','Porque juntos todo es mejor.'),
  d('Si el amor se pudiera envolver, ya te habría regalado el mío mil veces.','Thinking Out Loud','Ed Sheeran','Para cuando seamos viejitos y sigamos bailando.'),
  d('Contigo aprendí que el hogar no es un lugar, es una persona.','Amor eterno','Rocío Dúrcal','Porque mi hogar eres tú.'),
  d('Nunca me aburre mirarte; cada día descubro algo nuevo que me enamora.','Adore You','Harry Styles','Porque te adoro, así de simple.'),
  d('Último día del año: gracias por cada risa, cada abrazo y cada día contigo.','Die With a Smile','Lady Gaga y Bruno Mars','Para terminar el año a tu lado, y empezar el otro igual.',true),
  d('Feliz año nuevo. Mi primer deseo del año ya está cumplido: empezarlo contigo.','Here Comes the Sun','The Beatles','Porque contigo siempre sale el sol.',true),
  d('Este año quiero más viajes, más abrazos y más tú.','Bésame mucho','Consuelo Velázquez','Para que sea un año lleno de besos.'),
  d('Te quiero tal como eres, con todo y lo que tú crees que son defectos.','Just the Way You Are','Bruno Mars','Porque así, tal cual, me encantas.'),
  d('Ya casi llega el final del calendario, pero lo nuestro apenas empieza.','Cuando me enamoro','Enrique Iglesias y Juan Luis Guerra','Porque cada día me enamoro más.'),
  d('Mañana es Reyes… prepárate, porque el último regalo es el más especial.','Somewhere Only We Know','Keane','Para nuestro lugar, solo nuestro.'),
  d('Feliz Día de Reyes, mi amor. Abrí cada puerta pensando en ti, y el mayor regalo siempre fuiste tú.','Te amo','Nuestra canción','La que ha sonado todo este tiempo, solo para ti.',true)
 ]})()
};
window.CONFIG.dias[23].link=false;
