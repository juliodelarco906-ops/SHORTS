---
name: guion-short
description: Escribe un guion de YouTube Short en español para el canal Ni Idea con el método de la pregunta abierta (primera frase que abre una pregunta, respuesta al final, un giro cada 10-15 s). Úsala cuando pidan un short, un guion o ideas de vídeos para el canal.
---

# Guion de short (canal Ni Idea)

Lee `CANAL.md` (el método y el estilo) y mira un guion de `shorts/0*.md` como ejemplo de formato.

## Pasos
1. **Elige una historia real** con 3 o 4 momentos en que las cosas empeoran o cambian de golpe. Si no los tiene, busca otra.
2. **Escribe primero la última frase:** la respuesta que deja con la boca abierta.
3. **Luego la primera:** el momento más raro de la historia, alguien haciendo algo que no se entiende. Nunca un dato, ni "¿Sabías que…?", ni un saludo.
4. **Lo de en medio:** lo que está en juego hacia el segundo 8; algo nuevo cada 10-15 s; una última puerta antes del final. Sin destripar la respuesta.
5. **Comprueba cada dato en su fuente.** Lo que no esté claro, dilo como dudoso o quítalo.
6. **Pásate el cronómetro** antes de entregar: 900-1.100 caracteres de locución (50-70 s con la voz del canal), la respuesta en el último 10 %, ningún tramo de más de 20 s sin novedad. Escribe en el guion el segundo de cada giro.

## Formato del archivo
`shorts/NN-tema.md` con: título (<50 caracteres), "Las 3 pruebas", "Locución" (números escritos en letra), "Plan visual" (estilo Keyframes: cosas reales, un acento dorado, subtítulo arriba, el final vuelve a la primera imagen), "Datos (verificados)" con fuentes, y "Publicación" (descripción, comentario fijado, portada).

## Locución
ElevenLabs, voz "David Martin" (Nh2zY9kknu6z4pZy6FhD), modelo eleven_multilingual_v2, y después acelerar con `ffmpeg -filter:a atempo=1.25`. Guarda en `shorts/audio/NN-tema.mp3`.
