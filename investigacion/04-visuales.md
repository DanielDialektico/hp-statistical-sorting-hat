# Visuales del proyecto y referencias a Dialéktico

*Investigación del 28 de diciembre de 2026.* · [Volver al índice](00-indice.md)

Las ilustraciones toman como referencia el mundo de fantasía en pixel art de Dialéktico y los tonos oscuros, granate y dorado de su identidad. Se usaron las imágenes públicas de la marca y de la portada como referencias visuales durante la generación. ([Dialéktico](https://dialektico.com/), [tarjeta de identidad](https://dialektico.com/wp-content/uploads/2026/12/dialektico-identidad-13-compartir-1200x630-1.png), [mundo de Dialéktico](https://dialektico.com/wp-content/themes/dialektico/assets/img/home/hero-fondo-hd.webp))

| Archivo | Uso | Producción |
| --- | --- | --- |
| [Portada](../assets/portada.png) | Portada del README. Un observatorio con cuatro caminos de colores. | Ilustración original producida con el generador de imágenes integrado. |
| [Afinidades cercanas](../assets/afinidades-cercanas.png) | Ilustración del caso entre dos casas en los [resultados](03-resultados.md#casos-cercanos). | Ilustración original producida con el generador de imágenes integrado. |
| [Reparto por casa](../assets/reparto-por-casa.png) | Gráfico de resultados, con vista combinada y por cohorte. | Matplotlib a partir del [JSON agregado](../resultados/analisis.json). |

El [README](../README.md#cómo-funciona) contiene un diagrama Mermaid del cálculo. La [ficha de datos](02-fuentes-y-datos.md#cohortes-que-sí-entraron) incluye otro diagrama para la procedencia y la unión de cohortes.

## Regenerar el gráfico

```bash
python -m pip install matplotlib==3.8.2
python graficos.py
```

El [script](../graficos.py) usa las proporciones del análisis y coloca el total y las cohortes lado a lado. La información numérica también está en la [tabla de resultados](03-resultados.md#reparto-con-una-referencia-común).

## Instrucciones de generación de las ilustraciones

**Portada**

> Use case: stylized-concept. Wide landscape hero banner for a Spanish data-science GitHub repository. Create a new pixel-art fantasy scene with the 16-bit RPG visual language, deep plum shadows, black-cherry red and warm ember gold of the supplied Dialéktico brand references. Subject: an original plain folded burgundy wizard's hat, angular fabric silhouette with no face, hovering over a stone plinth in a small mountain observatory. Four simple colored particles or dot constellations arc from a data tablet under the hat toward four stone stations. Scene reads as an experiment about choosing four paths. Restrained old-school hand-crafted pixel clusters, strong silhouette, editorial composition, crisp clean contrast. Use the top and bottom safely for cropping a landscape banner, keep the subject in the middle third. No type, text, logo, watermark, official franchise crest, recognizable franchise character, or recognizable screen prop. Reference images are for art direction only.

**Afinidades cercanas**

> Use case: scientific-educational. Original small landscape pixel-art spot illustration for the methodology section of a data-science GitHub project by Dialéktico. Nighttime tabletop in a RPG observatory, two foreground orbs on equal low pedestals glowing sapphire and amber, a plain angular dark-burgundy wizard hat hovering between them and a few even glowing data pixels forming parallel trails. The two similar glows suggest a near tie. Focus on a few crisp shapes, warm gold and violet-black background, visual language and colors guided by the supplied brand images. Distinct composition from the hero, ample surrounding space, crisp hand-placed pixel-art effect. No lettering, logo, watermark, badges, numbers, or franchise insignia. References are style only.

Para conocer el proyecto de divulgación, visita [Sobre Daniel y Dialéktico](https://dialektico.com/sobre-mi/) y el [curso de machine learning](https://dialektico.com/cursoml/). El sitio también enlaza a su [canal de YouTube](https://www.youtube.com/@Dial%C3%A9ktico-dan). ([Sitio oficial](https://dialektico.com/))

## Fuentes

- [Dialéktico, sitio oficial](https://dialektico.com/)
- [Dialéktico, tarjeta de identidad](https://dialektico.com/wp-content/uploads/2026/12/dialektico-identidad-13-compartir-1200x630-1.png)
- [Dialéktico, ilustración de su mundo en la portada](https://dialektico.com/wp-content/themes/dialektico/assets/img/home/hero-fondo-hd.webp)
- [Sobre Daniel y Dialéktico](https://dialektico.com/sobre-mi/)
- [Dialéktico, curso de machine learning](https://dialektico.com/cursoml/)
- [Dialéktico, canal de YouTube](https://www.youtube.com/@Dial%C3%A9ktico-dan)
