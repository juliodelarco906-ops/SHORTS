# Ni Idea

**Cosas que no tenías ni idea. Una cada día, en menos de un minuto.**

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

**Lo que cambio para un canal generalista en español:**
- **Duración de 40 a 60 s.** En Shorts, mucha retención en un vídeo corto rinde más que un vídeo largo visto a medias.
- **El dato tiene que funcionar en una frase.** Si el gancho no se entiende leído en silencio en 2 segundos, el tema no vale, por bueno que sea.
- **Temas variados, misma marca:** mismo fondo oscuro, mismo dorado, misma voz y el mismo cierre. El espectador reconoce el canal aunque cambie el tema.
- **Medir y repetir.** Al décimo vídeo, el canal deja de ser generalista sin quererlo: el tema que mejor funcione dice qué hacer más.

## Qué hace que un dato pegue

1. **No te lo crees** (Cleopatra más cerca de la Luna que de las pirámides).
2. **Te pasa a ti, ahora** ("ahora mismo eres más bajo que esta mañana").
3. **Te están engañando** (el 9,99).
4. **Parece de otro planeta** (el pulpo).
5. **Lo usas cada día y no sabes cómo funciona** (el GPS).

Cada short del calendario es de un tipo distinto. Así sabremos pronto cuál funciona mejor.

## El canal

- **Nombre:** Ni Idea
- **Handle:** @niidea (compruébalo en YouTube; si está cogido: @niidea.shorts o @nitenianiidea)
- **Otras opciones de nombre:** Dato Bomba · Eso No Lo Sabías · Cero Magia
- **Descripción:**
  > Cosas que no tenías ni idea. Historia, cuerpo, dinero, animales, tecnología. Un dato cada día a las 21:30, explicado en menos de un minuto.
- **Foto de perfil:** un signo de interrogación dorado sobre fondo negro.
- **Banner:** "¿A que no tenías ni idea?" en blanco sobre negro.
- **Voz:** "David Martin" de tu ElevenLabs (español de España, profesional), modelo multilingüe v2, acelerada un 25 % al montar.
- **Estilo:** fondo casi negro, cosas reales con detalle, un solo acento dorado, subtítulos blancos arriba con la palabra clave resaltada.

## Calendario de publicación

| Día | Hora | Short | Tipo |
|---|---|---|---|
| Hoy, 17 dic | 21:30 | 01. Cleopatra está más cerca de la Luna que de las pirámides | No te lo crees |
| 18 dic | 21:30 | 02. Ahora mismo eres más bajo que esta mañana | Te pasa a ti |
| 19 dic | 21:30 | 03. El 9,99 no es para ahorrarte un céntimo | Te engañan |
| 20 dic | 21:30 | 04. El pulpo tiene 3 corazones y sangre azul | Otro planeta |
| 21 dic | 21:30 | 05. Tu GPS no envía nada, solo escucha | Lo usas cada día |

En `shorts/reserva/` hay 4 guiones más, con su locución, para cuando haga falta: el QR que funciona roto, la tarjeta sin batería, el microondas que no calienta el plato y el muelle que hay dentro de tu móvil.

21:30 es buena hora para España (pico de la noche) y coincide con la tarde en Latinoamérica (14:30 a 17:30). Publica siempre a la misma hora: la constancia cuenta.

## Rutina al publicar

1. Título de menos de 50 caracteres, con la frase del gancho.
2. Descripción: 1 frase + 3 hashtags.
3. Durante la primera hora, contesta a cada comentario. Fija un comentario con una pregunta.
4. A las 48 h mira la **retención** en YouTube Studio: si cae antes del segundo 3, el problema es el gancho. Si cae a mitad, es el ritmo.

## Cómo producir cada vídeo con Keyframes

En tu ordenador, con el pack ya instalado (lee su SETUP.md), pega en tu agente:

> /full-visual Haz este reel en español con la voz "David Martin" de ElevenLabs. El guion aprobado está en shorts/0X-....md. Formato 9:16, 40-60 s.

El kit pide aprobar el guion: ya lo está. Las locuciones generadas están en `shorts/audio/`.
