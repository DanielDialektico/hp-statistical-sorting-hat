# Metodología del Sombrero de valores

*Investigación del 28 de diciembre de 2026.* · [Volver al índice](00-indice.md)

## De las casas literarias a una regla

La pregunta del proyecto es «¿a qué casa se parece más lo que una persona valora?». Tomamos como punto de partida el capítulo del Sombrero Seleccionador de *La piedra filosofal* y las descripciones oficiales de las casas. En el programa, cada casa representa una combinación explícita de prioridades. Las asociaciones y los pesos se eligieron editorialmente. Las encuestas se usan para ubicar los perfiles en una escala de referencia. ([Bloomsbury, guía de lectura, capítulo 7](https://www.bloomsbury.com/media/hmqifwq2/harry-potter-and-the-philosopher-s-stone-discussion-guide.pdf#page=4), [HarryPotter.com, casas de Hogwarts](https://www.harrypotter.com/features/hogwarts-house-meanings))

| Casa | Rasgos de la literatura | Escalas del PVQ-RR elegidas |
| --- | --- | --- |
| Gryffindor | Audacia, valor y caballerosidad. ([Origen de Hogwarts](https://www.harrypotter.com/features/origins-of-hogwarts-school-of-witchcraft-and-wizardry)) | **50 %** búsqueda de desafíos, **25 %** autonomía para actuar y **25 %** justicia e igualdad. ([Definiciones de los valores](https://pubmed.ncbi.nlm.nih.gov/22823292/)) |
| Ravenclaw | Ingenio, sabiduría y gusto por aprender. ([Guía de las casas](https://www.harrypotter.com/features/hogwarts-house-meanings)) | **75 %** autonomía de pensamiento y **25 %** tolerancia. ([Definiciones de los valores](https://pubmed.ncbi.nlm.nih.gov/22823292/)) |
| Hufflepuff | Lealtad, paciencia, esfuerzo y juego limpio. ([Enciclopedia de Hogwarts, Hufflepuff](https://www.harrypotter.com/fact-file/magical-miscellany/hufflepuff)) | **Un tercio** cuidado de los cercanos, **un tercio** ser digno de confianza y **un tercio** justicia e igualdad. ([Definiciones de los valores](https://pubmed.ncbi.nlm.nih.gov/22823292/)) |
| Slytherin | Ambición, astucia y reputación. ([Guía de las casas](https://www.harrypotter.com/features/hogwarts-house-meanings)) | **50 %** logro, **25 %** control de recursos y **25 %** cuidado de la imagen pública. ([Definiciones de los valores](https://pubmed.ncbi.nlm.nih.gov/22823292/)) |

Justicia e igualdad cuenta en Gryffindor y Hufflepuff. En Gryffindor acompaña a la disposición a actuar. En Hufflepuff se combina con cuidado y compromiso. El cuestionario mide prioridades autoinformadas. Búsqueda de desafíos representa parte de la audacia, autonomía de pensamiento representa parte del ingenio, y logro y recursos representan parte de la ambición. El puntaje expresa afinidad con esos perfiles definidos para el proyecto. ([Guía de las casas](https://www.harrypotter.com/features/hogwarts-house-meanings), [Schwartz et al., refinamiento de la teoría](https://pubmed.ncbi.nlm.nih.gov/22823292/))

## Decisiones con LLM as judge

Se usó el modelo de lenguaje de Codex (OpenAI) como juez cualitativo (*LLM as judge*) al traducir los rasgos de las casas en facetas del PVQ-RR y proponer sus pesos. El LLM contrastó las descripciones literarias con las definiciones de valores de Schwartz. Su juicio quedó fijado en la tabla de arriba como una decisión editorial del proyecto. En la aplicación, las respuestas, los percentiles y los veredictos se procesan con las reglas y modelos numéricos publicados. [Casas de Hogwarts](https://www.harrypotter.com/features/hogwarts-house-meanings) · [Definiciones de los valores](https://pubmed.ncbi.nlm.nih.gov/22823292/) · [Reglas de puntuación](../app/score.js)

El LLM también propuso el margen de 5 puntos porcentuales para el desempate de la mezcla gaussiana. Es una convención de diseño. La escena de *La piedra filosofal* inspiró la opción de descartar una casa, como hace Harry al pedir que Slytherin quede fuera. En un caso reñido, la preferencia la expresa la persona que usa la app. [Escena de la Selección](https://www.harrypotter.com/features/why-the-philosophers-stone-sorting-ceremony-was-basically-the-best-one) · [Regla de desempate](05-modelos-entrenados.md#desempate-por-preferencia-personal)

## Cálculo paso a paso

1. **Armonizar.** Cada adaptador transforma una respuesta completa al PVQ-RR en 57 enteros de 1 a 6 en el orden de Schwartz. Se conserva la cohorte de procedencia y se filtran los perfiles adultos. Las decisiones por archivo están en [Fuentes y datos](02-fuentes-y-datos.md). ([Manual del PVQ-RR](https://www.researchgate.net/publication/308166496_Coding_and_analyzing_PVQ-RR_data_instructions_for_the_revised_Portrait_Values_Questionnaire))
2. **Centrar por persona.** Para un valor (v), se promedian sus tres ítems y se resta la media de los 57 ítems de esa persona. Se calculan diez de las 19 facetas del PVQ-RR. El centrado conserva la diferencia entre las prioridades declaradas por la misma persona. Los perfiles que dan la misma puntuación a los diez valores seleccionados quedan sin preferencia diferenciada. ([Manual del PVQ-RR, puntuación y centrado](https://www.researchgate.net/publication/308166496_Coding_and_analyzing_PVQ-RR_data_instructions_for_the_revised_Portrait_Values_Questionnaire))
3. **Combinar.** Para cada casa (h), se multiplica cada valor centrado por su peso (w) y se suman los productos. Los pesos de cada casa suman uno. Por ejemplo, Gryffindor toma la mitad de búsqueda de desafíos y un cuarto de cada una de las otras dos prioridades. ([Implementación de los perfiles](../sombrero.py))
4. **Calibrar.** Para cada casa, se calcula la media y la desviación estándar poblacional de la afinidad bruta en las 18.501 personas. Se estandariza cada resultado con esos dos parámetros. Así una puntuación de +1 significa una desviación estándar por encima de la media de esa casa. La calibración principal da un voto a cada fila. ([Resultado y parámetros](../resultados/analisis.json))
5. **Asignar.** Gana la casa con la puntuación estandarizada más alta. Si su ventaja sobre la segunda queda por debajo de **0,20**, el programa muestra las candidatas cercanas. Un empate numérico exacto deja la asignación abierta. El umbral es una convención de presentación y las puntuaciones conservan unidades de afinidad estandarizada. ([Implementación](../sombrero.py))
6. **Mostrar el nivel.** Para cada casa, se calcula el percentil empírico de su afinidad en la referencia. El cálculo cuenta las afinidades inferiores más la mitad de las iguales, divide por el total de perfiles y expresa el resultado de 0 a 100. Las claves de las frecuencias se redondean a diez decimales para comparar empates numéricos y el nivel se muestra con un decimal. El percentil indica la posición de la persona en la distribución de esa casa. La decisión y su margen usan las afinidades estandarizadas del paso anterior. ([Ejemplo](03-resultados.md#nivel-de-afinidad-por-casa), [implementación](../sombrero.py), [frecuencias publicadas](../resultados/analisis.json))

```text
prioridad(persona, valor) = media(3 ítems del valor) − media(57 ítems de la persona)
afinidad_bruta(persona, casa) = suma(peso_del_valor × prioridad)
afinidad(persona, casa) = (afinidad_bruta − media_de_la_casa) / desviación_de_la_casa
margen(persona) = mayor afinidad − segunda mayor afinidad
nivel(persona, casa) = 100 × (número de afinidades inferiores + 0,5 × número de afinidades iguales) / tamaño de la referencia
```

## Qué se comprobó

- **Integridad.** Los cuatro CSV se volvieron a descargar y el programa reprodujo el mismo [JSON agregado](../resultados/analisis.json). Cada adaptador valida el rango 1–6 y el orden o los nombres de los 57 ítems. El JSON incluye los hashes SHA-256 de las fuentes descargadas. ([Código de los adaptadores](../fuentes.py))
- **Coherencia de la regla.** Se construyó un perfil ficticio por casa con valores altos en sus prioridades. El programa le asignó la casa prevista. Las [pruebas](../tests/test_sombrero.py) también cubren respuestas planas, inválidas y un ítem duplicado.
- **Sensibilidad.** Se repitió el reparto con pesos iguales entre los valores de cada casa, y se hizo una segunda calibración en la que cada cohorte aporta la misma masa total. Se comparó la asignación de cada participante con la regla principal. ([Resultados del análisis de sensibilidad](03-resultados.md))

El porcentaje de asignaciones es una descripción de la muestra bajo una regla elegida. Los datos provienen de contextos distintos y la referencia principal está dominada por una cohorte laboral australiana. La asignación es una interpretación literaria explicable. ([Anglim y Marty 2025, muestra y limitaciones](https://journals.sagepub.com/doi/full/10.1177/19485506241281025))

## Fuentes

- [Bloomsbury, guía de lectura de Harry Potter and the Philosopher’s Stone](https://www.bloomsbury.com/media/hmqifwq2/harry-potter-and-the-philosopher-s-stone-discussion-guide.pdf#page=4)
- [HarryPotter.com, guía de rasgos de las cuatro casas](https://www.harrypotter.com/features/hogwarts-house-meanings)
- [HarryPotter.com, fundadores y origen de Hogwarts](https://www.harrypotter.com/features/origins-of-hogwarts-school-of-witchcraft-and-wizardry)
- [HarryPotter.com, entrada oficial de Hufflepuff](https://www.harrypotter.com/fact-file/magical-miscellany/hufflepuff)
- [Schwartz et al. 2012, Refining the theory of basic individual values](https://pubmed.ncbi.nlm.nih.gov/22823292/)
- [Schwartz, Coding and analyzing PVQ-RR data](https://www.researchgate.net/publication/308166496_Coding_and_analyzing_PVQ-RR_data_instructions_for_the_revised_Portrait_Values_Questionnaire)
- [Anglim y Marty 2025, Cognitive Ability and Personal Values](https://journals.sagepub.com/doi/full/10.1177/19485506241281025)

- [Reglas de puntuación de la app](../app/score.js)
- [Escena de la Selección](https://www.harrypotter.com/features/why-the-philosophers-stone-sorting-ceremony-was-basically-the-best-one)
- [Regla de desempate](05-modelos-entrenados.md#desempate-por-preferencia-personal)
