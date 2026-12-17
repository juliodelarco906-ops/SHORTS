# Dentro de la Máquina

**Lo que tocas cada día, abierto por dentro en 50 segundos.**

## Análisis del pack (Keyframes 0.2.14)

El ZIP es un kit que hace shorts explicativos con código (Remotion), voz de ElevenLabs y subtítulos palabra a palabra. Los 6 reels de ejemplo (78 a 127 s, 9:16) siguen la misma fórmula:

| Qué hacen | Por qué funciona |
|---|---|
| Gancho de 3 s con una contradicción ("tu pantalla siente un roce y no siente un boli") | Plantea una pregunta que el espectador ya tenía y no sabía formular |
| El objeto real, dibujado con detalle y abierto en corte | Dice "esto es de verdad", no IA genérica. Da ganas de volver a verlo |
| Un solo color de acento (dorado) para lo invisible: la carga, la señal | La vista sabe dónde mirar siempre, también sin sonido |
| Subtítulo arriba, palabra clave resaltada | Se entiende en silencio (la mayoría ve sin sonido al principio) |
| El final repite la primera imagen, ya resuelta | Invita a repetir el vídeo: más retención y más loop |
| Cierre: "mándaselo a alguien que…" | Los envíos por privado pesan mucho en el algoritmo de Shorts |

**Lo que cambio para YouTube en español:**
- **Duración de 45 a 60 s**, no de 80 a 120. En Shorts, una retención alta en un vídeo corto rinde más que un vídeo largo visto a medias.
- **Gancho en la primera frase y escrito en pantalla desde el fotograma 0**, sin intro ni logo.
- **Temas cotidianos que valen igual en España y Latinoamérica** (GPS, QR, tarjeta, microondas, móvil). Sin modismos locales en el guion.
- **Una serie reconocible**: siempre el mismo arranque visual (el objeto entero que se abre) y el mismo color de acento. Así el espectador reconoce el canal antes de leer el nombre.

## El canal

- **Nombre:** Dentro de la Máquina
- **Handle:** @dentrodelamaquina (compruébalo en YouTube; si está cogido: @dentrodlamaquina o @dentro.maquina)
- **Descripción:**
  > Abrimos por dentro lo que usas cada día: tu móvil, tu tarjeta, tu microondas. Un objeto, un misterio, 50 segundos. Nuevo short cada día a las 21:30.
- **Foto de perfil:** un engranaje dorado partido en corte sobre fondo negro (mismo dorado que el acento de los vídeos).
- **Banner:** "Lo que tocas cada día, por dentro." en blanco sobre negro, con 3 objetos en corte (móvil, tarjeta, microondas).
- **Voz:** "Dentro de la Maquina - Narrador" (ya está en tu ElevenLabs), modelo multilingüe v2.
- **Estilo:** fondo casi negro, objetos reales con detalle, un solo acento dorado, subtítulos blancos arriba con la palabra clave resaltada.

## Calendario de publicación

| Día | Hora | Short |
|---|---|---|
| Hoy, 17 dic | 21:30 | 01. GPS: tu móvil no habla con los satélites |
| 18 dic | 21:30 | 02. El QR que funciona roto |
| 19 dic | 21:30 | 03. Tu tarjeta contactless no tiene batería |
| 20 dic | 21:30 | 04. El microondas no calienta el plato |
| 21 dic | 21:30 | 05. Cómo sabe tu móvil que está boca abajo |

21:30 es buena hora para España (pico de la noche) y coincide con la tarde en Latinoamérica (14:30 a 17:30). Publica siempre a la misma hora: la constancia cuenta.

## Rutina al publicar

1. Título de menos de 50 caracteres, con la contradicción del gancho.
2. Descripción: 1 frase + 3 hashtags (#shorts #tecnologia #curiosidades).
3. Durante la primera hora, contesta a cada comentario. Fija un comentario con una pregunta ("¿Qué objeto abrimos mañana?").
4. A las 48 h mira la **retención** en YouTube Studio: si cae antes del segundo 3, el problema es el gancho. Si cae a mitad, es el ritmo.

## Cómo producir cada vídeo con Keyframes

En tu ordenador, con el pack ya instalado (lee su SETUP.md), pega en tu agente:

> /full-visual Haz este reel en español con mi voz "Dentro de la Maquina - Narrador". El guion aprobado está en shorts/0X-....md. Formato 9:16, 45-60 s.

El kit pide aprobar el guion: ya lo está. Las locuciones generadas están en `shorts/audio/`.
