# Resultados y sensibilidad del reparto

*Investigación del 28 de diciembre de 2026.* · [Volver al índice](00-indice.md)

## Reparto con una referencia común

Los **18.501 perfiles** se puntuaron con las cuatro reglas literarias y con una calibración común. La cohorte de postulantes aporta **15.552 casos (84,1 %)**. Los recuentos de la tabla se obtienen del [JSON reproducible](../resultados/analisis.json). ([Muestra principal de Anglim y Marty](https://journals.sagepub.com/doi/full/10.1177/19485506241281025))

| Cohorte | Gryffindor | Ravenclaw | Hufflepuff | Slytherin | Total |
| --- | ---: | ---: | ---: | ---: | ---: |
| Anglim y Marty, postulantes | 3.460 | 3.354 | 4.477 | 4.261 | 15.552 |
| Anglim et al., comparación | 437 | 318 | 243 | 807 | 1.805 |
| Jakob et al. | 191 | 253 | 135 | 314 | 893 |
| Mifsud y Sammut | 46 | 40 | 12 | 153 | 251 |
| **Total** | **4.134** | **3.965** | **4.867** | **5.535** | **18.501** |
| **Porcentaje** | **22,3 %** | **21,4 %** | **26,3 %** | **29,9 %** | **100 %** |

*Cálculos propios de las [cuatro fuentes descritas](02-fuentes-y-datos.md). Los porcentajes se redondean a un decimal.*

![Gráfico de proporciones totales y distribuciones por cohorte](../assets/reparto-por-casa.png)

Los valores que más destacan entre los asignados a cada casa son búsqueda de desafíos en Gryffindor (+0,78), autonomía de pensamiento en Ravenclaw (+0,63), cuidado de los cercanos en Hufflepuff (+0,40) y control de recursos en Slytherin (+0,69). Se expresan en puntos del PVQ-RR centrados por persona, como distancia frente a la media de cada valor en la muestra. Son descripciones de perfiles construidos con esa misma regla. ([Cálculo y valores completos](../resultados/analisis.json), [manual de centrado de Schwartz](https://www.researchgate.net/publication/308166496_Coding_and_analyzing_PVQ-RR_data_instructions_for_the_revised_Portrait_Values_Questionnaire))

## Casos cercanos

Con un umbral de **0,20** unidades de afinidad estandarizada, **3.968 perfiles (21,4 %)** quedaron cerca de dos casas. Hufflepuff y Ravenclaw fue el par de primeras opciones más frecuente, con **759** casos. En la muestra principal hubo cero empates exactos. ([Resultados agregados](../resultados/analisis.json), [definición del margen](01-metodologia.md))

![Un sombrero flotante entre dos orbes muy cercanos, azul y dorado](../assets/afinidades-cercanas.png)

El [ejemplo ficticio](../ejemplos/dos-casas.json) da **+0,32 a Ravenclaw** y **+0,23 a Hufflepuff**. En el ejemplo, la persona da importancia a pensar de forma independiente, cuidar a los suyos y tratar con justicia. El programa elige Ravenclaw y devuelve Hufflepuff como una opción cercana. ([Ejecutable](../sombrero.py), [calibración publicada](../resultados/analisis.json))

## Nivel de afinidad por casa

La escala de **0 a 100** sitúa a cada persona respecto de los **18.501 perfiles de referencia**. En el ejemplo, 63,3 en Ravenclaw significa que su afinidad con Ravenclaw está por encima de aproximadamente 63 de cada 100 perfiles de referencia para esa casa. El cálculo da medio peso a las afinidades iguales. Los cuatro niveles describen posiciones en cuatro distribuciones. ([Método de cálculo](01-metodologia.md#cálculo-paso-a-paso), [distribuciones agregadas](../resultados/analisis.json))

| Casa | Nivel de afinidad del ejemplo | Afinidad estandarizada |
| --- | ---: | ---: |
| Ravenclaw | 63,3 / 100 | +0,32 |
| Hufflepuff | 58,4 / 100 | +0,23 |
| Gryffindor | 49,8 / 100 | −0,02 |
| Slytherin | 15,0 / 100 | −1,00 |

*Cálculo para el [perfil ficticio](../ejemplos/dos-casas.json) con la [calibración publicada](../resultados/analisis.json). La diferencia entre las dos afinidades estandarizadas más altas es 0,096, por debajo del umbral de 0,20.*

## Cuánto dependen las casas de las reglas elegidas

| Comprobación | Qué se cambia | Cuántas personas conservan su casa |
| --- | --- | ---: |
| Pesos internos iguales | Cada valor pesa lo mismo dentro de su casa. Se recalibran las cuatro afinidades. | 15.831 · 85,6 % |
| Cuatro cohortes con igual peso | La media y la desviación se estiman dando a cada cohorte la misma masa total. Después se evalúan los mismos 18.501 perfiles. | 15.159 · 81,9 % |

*Cálculos propios del [informe agregado](../resultados/analisis.json).*

Con la calibración de igual peso por cohorte, **Hufflepuff pasa de 4.867 a 7.712 asignaciones**, un **41,7 %**. En la calibración principal la casa más numerosa es Slytherin. Esta diferencia es una razón para presentar los resultados como un reparto de las muestras usadas bajo reglas explícitas. El contexto laboral, las distintas vías de reclutamiento y la procedencia de las cuatro cohortes forman parte de su interpretación. ([Resultados de calibración alternativa](../resultados/analisis.json), [Fuentes y datos](02-fuentes-y-datos.md), [Anglim y Marty 2025, limitaciones](https://journals.sagepub.com/doi/full/10.1177/19485506241281025))

## Fuentes

- [Anglim y Marty 2025, Cognitive Ability and Personal Values](https://journals.sagepub.com/doi/full/10.1177/19485506241281025)
- [Schwartz, manual de puntuación y centrado del PVQ-RR](https://www.researchgate.net/publication/308166496_Coding_and_analyzing_PVQ-RR_data_instructions_for_the_revised_Portrait_Values_Questionnaire)
