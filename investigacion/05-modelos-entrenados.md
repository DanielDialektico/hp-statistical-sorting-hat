# Modelos entrenados del Sombrero

*Fecha de la actualización: 2026-12-28.* · [Volver al índice](00-indice.md)

## Qué aprende cada método

Las tres modalidades originales usan las prioridades relativas del cuestionario como una regla editorial. Para entrenar los dos métodos de agrupamiento, usamos las cuatro afinidades estandarizadas de la modalidad Literario como coordenadas. Los datos de entrada son los mismos 18.501 perfiles adultos de las cuatro cohortes, sin etiquetas de casa. [Método literario](01-metodologia.md) · [Cohortes](02-fuentes-y-datos.md) · [Entrenamiento](../calibrar_app.py)

- **K-medias.** Ajustamos cuatro centros con 20 inicializaciones y semilla 42. El resultado es la casa del grupo cuyo centro queda a menor distancia euclidiana de las cuatro afinidades del usuario. [Guía de scikit-learn](https://scikit-learn.org/stable/modules/clustering.html#k-means) · [Ajuste](../calibrar_app.py)
- **Mezcla gaussiana.** Ajustamos cuatro componentes de covarianza completa con diez inicializaciones, semilla 42 y hasta 300 iteraciones. El resultado es la casa del componente con mayor probabilidad posterior bajo el modelo. Las cuatro probabilidades suman uno antes de redondear. Expresan pertenencia al grupo estadístico. [Guía de scikit-learn](https://scikit-learn.org/stable/modules/mixture.html) · [Ajuste](../calibrar_app.py)

## Cómo reciben su nombre los grupos

Cada centro tiene una coordenada por afinidad literaria. Probamos las 24 maneras de etiquetar los cuatro grupos con las cuatro casas. Elegimos la correspondencia uno a uno que maximiza la suma de las coordenadas asignadas. Los modelos aprenden los grupos y el criterio literario les pone nombre. Fijamos cuatro grupos para la comparación. La correspondencia es relativa a los demás centros. Por ejemplo, el centro de la mezcla asociado a Hufflepuff queda en −0,06 z en esa afinidad literaria, ligeramente por debajo de la media. [Centros exportados](../app/reference.js) [Ajuste](../calibrar_app.py)

Los percentiles de K-medias se calculan con la distancia negativa al centro, de modo que una distancia menor da un percentil mayor. En la mezcla se calculan con la probabilidad posterior del componente. Las distribuciones marginales se ordenan y se cuantizan a seis decimales. El percentil asigna la mitad del peso a los empates. La barra y la cifra que decide el veredicto miden cosas distintas y pueden ordenar las casas de otra manera. [Cálculo en la aplicación](../app/score.js) · [Calibración](../calibrar_app.py)

## Comparación sobre la muestra de entrenamiento

| Modalidad | Gryffindor | Ravenclaw | Hufflepuff | Slytherin | Coincide con Literario |
| --- | ---: | ---: | ---: | ---: | ---: |
| Literario | 4.134 | 3.965 | 4.867 | 5.535 | Referencia. [Cifras](../resultados/modelos-app.json) |
| K-medias | 4.488 | 3.731 | 5.792 | 4.490 | 10.393 de 18.501 (56,2 %). [Cifras](../resultados/modelos-app.json) |
| Mezcla gaussiana | 4.695 | 3.045 | 8.095 | 2.666 | 7.652 de 18.501 (41,4 %). [Cifras](../resultados/modelos-app.json) |

K-medias y mezcla gaussiana coinciden en 11.558 de 18.501 casos (62,5 %). Estas cifras describen el acuerdo en la misma muestra de ajuste. Ambas modalidades comparten las afinidades literarias como entrada y heredan la composición de la muestra. [Cifras](../resultados/modelos-app.json) · [Cohortes](02-fuentes-y-datos.md)

## Fuentes

- [Método literario](01-metodologia.md)
- [Cohortes](02-fuentes-y-datos.md)
- [K-medias en scikit-learn](https://scikit-learn.org/stable/modules/clustering.html#k-means)
- [Mezclas gaussianas en scikit-learn](https://scikit-learn.org/stable/modules/mixture.html)
- [Ajuste y calibración](../calibrar_app.py)
- [Puntuación en la aplicación](../app/score.js)
- [Centros exportados](../app/reference.js)
- [Resultados agregados](../resultados/modelos-app.json)
