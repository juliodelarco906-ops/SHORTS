# Ni Idea

**Historias reales de las que no tenías ni idea. Una cada día, en un minuto.**

Canal generalista de shorts: historia, cuerpo humano, dinero, animales, tecnología… Da igual el tema. Lo que manda es que el dato pegue.

## Análisis del pack (Keyframes 0.2.14)

El ZIP es un kit que hace shorts explicativos con código (Remotion), voz de ElevenLabs y subtítulos palabra a palabra. Los 6 reels de ejemplo (78 a 127 s, 9:16) son de tecnología, pero la fórmula vale para cualquier tema:

| Qué hacen | Por qué funciona |
|---|---|
| Gancho de 3 s con una contradicción ("tu pantalla siente un roce y no siente un boli") | Plantea una pregunta que el espectador ya tenía y no sabía formular |
| Cosas reales dibujadas con detalle, nunca imágenes de IA | Dice "esto es de verdad". Da confianza y ganas de volver a verlo |
| Un solo color de acento (dorado) para lo importante | La vista sabe dónde mirar siempre, también sin sonido |
| Subtítulo arriba, palabra clave resaltada | Se entiende en silencio (casi todos empiezan a ver sin sonido) |
| El final repite la primera imagen, ya explicada | Invita a repetir el vídeo: más retención y más loop |
| Cierre: "mándaselo a alguien que…" | Los envíos por privado pesan mucho en el algoritmo de Shorts |

**Lo que cambio para un canal generalista:** historias, no datos. Ver el método.

## El método (del vídeo de referencia: 750 shorts de 22 canales)

Mismos canales, mismo tema, 25 veces más visitas. La diferencia nunca fue la animación: fue **cuándo te dan la respuesta**.

1. **La primera frase abre una pregunta.** Empieza en el momento más raro de la historia: alguien haciendo algo que no se entiende. Nunca un dato ("El soldado más joven tenía 6 años": deslizas), nunca "Hola, chicos" ni "¿Sabías que…?".
2. **La respuesta va al final**, en el último tramo. Si respondes algo antes, que ya haya otra pregunta abierta más gorda. Se escribe al revés: primero la última frase, luego la primera, luego lo de en medio.
3. **Algo nuevo cada 10 o 15 segundos** que complique las cosas. Lo que está en juego, claro hacia el segundo 8. Y cuando parece que se acaba, una última puerta. Si no encuentras 3 o 4 giros, la historia no da para un short: busca otra.

**Pruebas antes de publicar:**
- Escucha solo la primera frase. ¿Te deja con una pregunta?
- Cronómetro: ¿en qué segundo se responde la pregunta del principio? Tiene que ser en el último 10 %.
- ¿Hay algún tramo de más de 20 segundos sin nada nuevo? Ahí se va la gente.

**Keyframes + método:** del kit me quedo con el estilo visual (cosas reales, un acento dorado, subtítulo arriba, el final que vuelve a la primera imagen). Del vídeo, la estructura. Donde chocan, manda el vídeo: Keyframes da la respuesta en el segundo 8 a 10, y aquí va al final.

**Monetización:** YouTube pide 1.000 suscriptores y 10 millones de visitas de shorts en 90 días. Con shorts de 5.000 visitas no se llega: se llega cuando, de vez en cuando, uno revienta. El vídeo dice que el listón sube a 20 millones el 1 de febrero; no lo he podido comprobar.

**La competencia:** muchos canales grandes de historia en inglés se doblan a 20 idiomas, español incluido. Tu ventaja no es el idioma, es contar mejor la historia.

## El canal

- **Nombre:** Ni Idea
- **Handle:** @niidea (compruébalo en YouTube; si está cogido: @niidea.shorts o @nitenianiidea)
- **Otras opciones de nombre:** Dato Bomba · Eso No Lo Sabías · Cero Magia
- **Descripción:**
  > Cosas que no tenías ni idea. Historias reales que no te esperas. Una cada día a las 21:30, en un minuto.
- **Foto de perfil:** un signo de interrogación dorado sobre fondo negro.
- **Banner:** "¿A que no tenías ni idea?" en blanco sobre negro.
- **Voz:** "David Martin" de tu ElevenLabs (español de España, profesional), modelo multilingüe v2, acelerada un 25 % al montar.
- **Estilo:** fondo casi negro, cosas reales con detalle, un solo acento dorado, subtítulos blancos arriba con la palabra clave resaltada.

## Calendario de publicación

| Día | Hora | Short | Tema |
|---|---|---|---|
| Hoy, 17 dic | 21:30 | 01. Siguió luchando 29 años en una guerra que ya había acabado (Onoda) | Historia |
| 18 dic | 21:30 | 02. Este avión derribado es la razón de que tengas GPS (KAL 007) | Historia + tecnología |
| 19 dic | 21:30 | 03. Le cayeron 7 rayos. A él solo (Roy Sullivan) | Increíble pero cierto |
| 20 dic | 21:30 | 04. Un tanque vacío, un rastro de agua y un desagüe (Inky el pulpo) | Animales |
| 21 dic | 21:30 | 05. El Titanic se hundía y él se fue a beber whisky (Charles Joughin) | Historia |

Cada guion lleva sus 3 pruebas pasadas: la pregunta de la primera frase, el segundo en que se responde y dónde caen los giros.

En `shorts/reserva/` quedan 9 guiones anteriores con su locución. Son de formato "dato" (la respuesta en la primera frase): según el método, rendirían menos. Antes de usarlos, hay que reescribirlos como historia con la respuesta al final.

21:30 es buena hora para España (pico de la noche) y coincide con la tarde en Latinoamérica (14:30 a 17:30). Publica siempre a la misma hora: la constancia cuenta.

## Rutina al publicar

1. Título de menos de 50 caracteres, con la frase del gancho.
2. Descripción: 1 frase + 3 hashtags.
3. Pasa las 3 pruebas del método antes de subirlo.
4. Durante la primera hora, contesta a cada comentario. Fija un comentario con una pregunta.
5. A las 48 h mira la **retención** en YouTube Studio: si cae antes del segundo 3, el problema es el gancho. Si cae a mitad, es el ritmo.

## Cómo producir cada vídeo con Keyframes

En tu ordenador, con el pack ya instalado (lee su SETUP.md), pega en tu agente:

> /full-visual Haz este reel en español con la voz "David Martin" de ElevenLabs. El guion aprobado está en shorts/0X-....md. Formato 9:16, 50-75 s. La respuesta va al final: no la adelantes en pantalla.

El kit pide aprobar el guion: ya lo está. Las locuciones generadas están en `shorts/audio/`.
