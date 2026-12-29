# Sombrero Seleccionador Estadístico

![Sombrero de viaje flotando en un observatorio de pixel art sobre cuatro caminos de luz](assets/portada.png)

Un proyecto de [Dialéktico](https://dialektico.com/) que reparte **18.501 perfiles adultos** entre las cuatro casas de Hogwarts a partir de sus valores personales. Las descripciones literarias fijan qué premia cada casa. Las respuestas a un mismo cuestionario de 57 ítems permiten calcular y comparar cuatro afinidades. [Casas de Hogwarts](https://www.harrypotter.com/features/hogwarts-house-meanings) · [Metodología](investigacion/01-metodologia.md)

## Juega en Windows

**[Descargar Sombrero de Dialéktico 1.2.0 para Windows x64](https://github.com/DanielDialektico/hp-statistical-sorting-hat/releases/download/v1.2.0/Sombrero-Dialektico-1.2.0-Windows-x64.exe)** · [Versión y huella SHA-256](https://github.com/DanielDialektico/hp-statistical-sorting-hat/releases/tag/v1.2.0). Instalador sin firma digital.

### Requisitos para jugar

- **Windows 10 u 11 de 64 bits (x64)**. La aplicación se probó en Windows 11. [Compatibilidad de Electron con Windows](https://www.electronjs.org/blog/windows-7-to-8-1-deprecation-notice)
- **Alrededor de 1 GB libre durante la instalación**. El archivo de descarga ocupa 125 MB y la aplicación incluye su entorno de ejecución. [Descarga publicada](https://github.com/DanielDialektico/hp-statistical-sorting-hat/releases/tag/v1.2.0)
- **Conexión a internet para descargar el instalador**. Una vez descargado, puedes instalar y jugar sin conexión. El instalador incluye todo lo necesario, con la calibración y los recursos gráficos.

Abre el archivo `Sombrero-Dialektico-1.2.0-Windows-x64.exe` y sigue el asistente. Al terminar, puedes abrir la aplicación desde el asistente o buscar **Sombrero de Dialéktico** en el menú Inicio.

Pulsa el sombrero para empezar. Las preguntas y el veredicto aparecen palabra por palabra en globos de diálogo, al ritmo de la boca del sombrero. Con movimiento reducido, el texto aparece de inmediato. Mmerf mago abre la guía en cualquier pantalla. Responde con el ratón o las teclas del 1 al 6. Toca el sombrero durante el cuestionario para recibir pistas y al final para cambiar de modelo. Puedes volver atrás y corregir respuestas. Al cerrar o empezar otra partida se descartan las respuestas. Funciona sin conexión. [Interfaz](app/ui.js)

![Resultados del perfil de ejemplo en la aplicación de Dialéktico](assets/app.png)

Las [57 frases en español](app/questions.js) son una creación divulgativa de Dialéktico inspirada en los valores de Schwartz. La referencia procede del PVQ-RR original. El cambio de enunciados y de formato de respuesta limita la comparación. Los percentiles son orientativos y la adaptación carece de validación psicométrica. [Muestras y límites](investigacion/02-fuentes-y-datos.md)

| Modelo | Cómo combina las prioridades dentro de cada casa |
| --- | --- |
| Literario | Media con los [pesos de la investigación](investigacion/01-metodologia.md). |
| Equilibrado | Media simple. Todos los valores de una casa pesan igual. [Cálculo](app/score.js) |
| Mínimo | Toma la prioridad más baja. Permite explorar qué ocurre si un valor muy alto no puede compensar otro bajo. [Cálculo](app/score.js) |
| K-medias | Aprende cuatro centros y elige el más cercano a tus afinidades literarias. [Metodología](investigacion/05-modelos-entrenados.md) |
| Mezcla gaussiana | Aprende cuatro grupos que pueden solaparse y elige el de mayor probabilidad bajo el modelo. [Metodología](investigacion/05-modelos-entrenados.md) |

El botón **?** de cada modalidad abre su regla de cálculo, un ejemplo y los pesos o los centros de las casas. Al cambiar de modalidad se reutilizan las mismas respuestas. Cada barra muestra un percentil respecto a los 18.501 perfiles de referencia para esa casa y modalidad. [Calibración](calibrar_app.py) · [Puntuaciones](app/score.js)

En **Mezcla gaussiana**, cuando varias casas quedan a 5 puntos porcentuales o menos de la primera, puedes elegir una finalista, descartar una o seguir sin preferencia. La pregunta afecta al veredicto y la tabla conserva las probabilidades del modelo. [Desempate por preferencia](investigacion/05-modelos-entrenados.md#desempate-por-preferencia-personal) · [Decisiones con LLM as judge](investigacion/01-metodologia.md#decisiones-con-llm-as-judge)

### Ejecutar la aplicación desde el código

Usa **Node.js 22.12.0 o superior con npm**. El flujo se probó en Windows 11 con Node.js 24 y npm 11. Para obtener el código usa Git o descarga el ZIP del repositorio. La primera ejecución requiere internet para descargar las dependencias de npm y Electron. Los recursos y la calibración agregada están en el repositorio. [Dependencias de la aplicación](package-lock.json) · [Instalación de Electron](https://www.electronjs.org/docs/latest/tutorial/installation)

Desde la raíz del repositorio, ejecuta estos comandos en Windows PowerShell.

```powershell
npm.cmd ci
npm.cmd start
```

### Probar la interfaz y generar el instalador

Tras instalar las dependencias, ejecuta desde la misma carpeta.

```powershell
npx.cmd electron tests/ui.cjs
npx.cmd electron tests/recorrido.cjs
npm.cmd run installer
```

El instalador x64 aparece en `dist/`. La primera compilación requiere internet para descargar las herramientas de empaquetado. Incluye las tipografías [Cinzel](app/LICENSE-cinzel.txt) y [Pixelify Sans](app/LICENSE-pixelify-sans.txt). [Configuración del instalador](package.json)

## Qué obtuvo el Sombrero

| Casa | Prioridades que pesan en la regla | Perfiles |
| --- | --- | ---: |
| Gryffindor | Afrontar desafíos, actuar por cuenta propia y defender un trato justo. | 4.134 · 22,3 % |
| Ravenclaw | Pensar con independencia y considerar perspectivas distintas. | 3.965 · 21,4 % |
| Hufflepuff | Cuidar a los demás, ser digno de confianza y valorar la igualdad. | 4.867 · 26,3 % |
| Slytherin | Buscar el logro, disponer de recursos y cuidar la reputación. | 5.535 · 29,9 % |

*Las prioridades son aproximaciones al canon. Los recuentos se calcularon con la regla elegida y describen la muestra combinada. [Regla y pesos](investigacion/01-metodologia.md) · [Resultados numéricos](resultados/analisis.json)*

![Proporción asignada a cada casa y comparación de las cuatro cohortes en la misma escala](assets/reparto-por-casa.png)

En **3.968 perfiles (21,4 %)**, las dos afinidades principales quedaron a menos de 0,20 unidades de distancia. Hufflepuff y Ravenclaw fue el par cercano más frecuente, con 759 casos. [Resultados por cohorte](investigacion/03-resultados.md)

## Cómo funciona

```mermaid
flowchart LR
    A["57 respuestas<br/>PVQ-RR"] --> B["Prioridades respecto<br/>a la propia media"]
    L["Las casas en<br/>la literatura"] --> C["Cuatro reglas<br/>de afinidad"]
    B --> C
    C --> D["Calibración en las<br/>cuatro cohortes"]
    D --> E["Casa con mayor<br/>afinidad y margen"]
    classDef data fill:#281b32,stroke:#a798b8,color:#fff2e0
    classDef canon fill:#4d1927,stroke:#e76253,color:#fff2e0
    classDef result fill:#403219,stroke:#f1c35a,color:#fff2e0
    class A,B,D data
    class L,C canon
    class E result
```

El algoritmo es una **regla de puntuación ponderada**. Por ejemplo, la mitad de la afinidad de Gryffindor viene de la búsqueda de desafíos. Una vez calculada cada afinidad, se expresa en desviaciones estándar respecto de la distribución de esa casa. El margen entre las dos puntuaciones más altas permite mostrar cuándo el reparto es ajustado. [Fórmulas, pesos y decisiones](investigacion/01-metodologia.md)

## Probar y reproducir

Para calcular afinidades y ejecutar las pruebas de Python se requiere **Python 3.11 o superior**. Estos comandos usan la biblioteca estándar.

```bash
git clone https://github.com/DanielDialektico/hp-statistical-sorting-hat.git
cd hp-statistical-sorting-hat
python -X utf8 sombrero.py --perfil ejemplos/dos-casas.json --calibracion resultados/analisis.json
```

El ejemplo es ficticio. El JSON de entrada contiene 57 enteros de 1 a 6 en el orden del cuestionario. El comando devuelve la casa asignada, las cuatro afinidades, su margen y el **nivel de afinidad de 0 a 100 por casa**. Un nivel de 63,3 en Ravenclaw sitúa esa afinidad en el percentil 63,3 de la muestra de referencia para Ravenclaw. Cada casa tiene su propia distribución. [Cómo leer el nivel](investigacion/03-resultados.md#nivel-de-afinidad-por-casa) · [Versiones del cuestionario en español](https://scholarworks.gvsu.edu/orpc/vol2/iss2/9/) · [Ejemplo de entrada](ejemplos/dos-casas.json)

```bash
# Descargar los CSV de origen y repetir el análisis.
python -X utf8 sombrero.py --salida resultados/analisis.json

# Repetir la calibración con una sola cohorte.
python -X utf8 sombrero.py --fuentes anglim
python -X utf8 sombrero.py --fuentes jakob

# Ejecutar pruebas locales.
python -m unittest discover -s tests -v
```

Los CSV se guardan en `datos/`, una carpeta que Git ignora. En el repositorio se incluyen las cifras agregadas, la calibración, el código y las referencias de cada fuente. [Procedencia y esquema de los datos](investigacion/02-fuentes-y-datos.md)

Para volver a entrenar los modelos de la aplicación, instala las [dependencias de entrenamiento](requirements-modelos.txt) en un entorno con Python 3.11 y ejecuta los siguientes comandos. La primera ejecución necesita conexión si faltan los CSV. [Metodología de entrenamiento](investigacion/05-modelos-entrenados.md)

```bash
python -m pip install -r requirements-modelos.txt
python -X utf8 calibrar_app.py datos
```

Si también quieres regenerar la gráfica, instala Matplotlib con [`requirements.txt`](requirements.txt). En Windows puedes usar un entorno virtual.

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -X utf8 graficos.py
```

## Datasets utilizados

| Fuente | Perfiles puntuados | Procedencia |
| --- | ---: | --- |
| Anglim y Marty, 2025 | 15.552 | Adultos australianos en procesos de selección laboral. [Artículo](https://journals.sagepub.com/doi/full/10.1177/19485506241281025) · [CSV](https://osf.io/download/z74vt/) |
| Anglim et al., 2022 | 1.805 | Grupo australiano de comparación que respondió fuera de un proceso de selección. [Artículo](https://www.tandfonline.com/doi/abs/10.1080/1359432X.2021.2008911) · [CSV](https://osf.io/download/dqw2u/) |
| Jakob et al., 2019 | 893 | Participantes adultos en un estudio en línea sobre Hogwarts y valores. [Artículo](https://pure.uva.nl/ws/files/51367811/240_3358_1_PB.pdf) · [CSV](https://osf.io/download/kcxmj/) |
| Mifsud y Sammut, 2023 | 251 | Adultos reclutados en Prolific para un estudio sobre cosmovisiones. [Artículo](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0288451) · [Tabla de respuestas](https://itemresponsewarehouse.org/tables/mifsud_2023_pvq_rr/) |

La primera cohorte representa el 84,1 % del total. Al dar el mismo peso a las cuatro cohortes durante la calibración, **Hufflepuff pasa a ser la casa más numerosa (41,7 %)**. [Sensibilidad y alcance de los resultados](investigacion/03-resultados.md)

## Otros datasets posibles

| Fuente | Qué aportaría al proyecto |
| --- | --- |
| **Schwartz y Cieciuch, 53.472 personas** | Mismo PVQ-RR, aplicado a 49 grupos culturales. En su repositorio verifiqué cuestionarios, scripts y resultados estadísticos. El acceso a respuestas individuales quedó sin resolver. [Artículo](https://pubmed.ncbi.nlm.nih.gov/33682477/) · [Materiales en OSF](https://osf.io/w9as3/?view_only=e1f02bf232c34d39b9884398b4f2df63) |
| **European Social Survey** | Encuestas de varios países y rondas. La versión de 21 ítems mide diez valores amplios y requeriría adaptar los perfiles literarios a ese nivel de detalle. [Portal de valores](https://ess.sikt.no/en/theme/321b06ad-1b98-4b7d-93ad-ca8a24e8788a/0ad446a2-7069-46a2-a4ac-1878e4c9c0ae/) · [Escala PVQ-21](https://zis.gesis.org/s/skala/openScale/253?lang=en) |
| **CAPE, 962 estudiantes** | PVQ-RR en cinco países, con edades de 15 a 29 años. La tabla pública contiene respuestas. Para integrarla a este análisis de adultos queda por verificar el mapa de ítems y el criterio de edad al responder. [Datos de origen](https://doi.org/10.5281/zenodo.24313886) · [Tabla de valores](https://itemresponsewarehouse.org/tables/tsvetkova_2026_personal_values/) |
| **YourMorals, 31.981 personas** | Datos de valores en EE. UU. obtenidos con el Schwartz Value Survey. Su formato de respuesta y sus diez valores amplios lo hacen un candidato para otra versión de la regla. [Artículo y datos](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0362955) |
| **OpenPsychometrics, alrededor de un millón** | Los 50 ítems del Big Five permiten un Sombrero de rasgos de personalidad, con un conjunto distinto de variables. [Catálogo de datos](https://openpsychometrics.org/_rawdata/) |

[Más detalles sobre acceso, compatibilidad y posibles solapamientos](investigacion/02-fuentes-y-datos.md)

## Dialéktico

Ciencia de datos e inteligencia artificial en español, con proyectos que parten de una pregunta y muestran el código y la evidencia. [Sitio de Dialéktico](https://dialektico.com/) · [Sobre Daniel y Dialéktico](https://dialektico.com/sobre-mi/) · [Curso de machine learning](https://dialektico.com/cursoml/) · [Canal de YouTube](https://www.youtube.com/@Dial%C3%A9ktico-dan)

Las ilustraciones originales usan el pixel art y la paleta oscura, granate y dorada de Dialéktico como referencia. [Créditos visuales](investigacion/04-visuales.md)

