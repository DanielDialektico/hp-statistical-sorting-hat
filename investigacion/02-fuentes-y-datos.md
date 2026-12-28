# Fuentes, compatibilidad y unión de cohortes

*Investigación del 28 de diciembre de 2026.* · [Volver al índice](00-indice.md)

## Estudio de 53.472 personas

Schwartz y Cieciuch evaluaron el **PVQ-RR de 57 ítems** en **53.472 personas de 49 grupos culturales**. Revisé el enlace OSF facilitado por el artículo. Su carpeta de resultados contiene materiales suplementarios, una hoja de coordenadas para el escalamiento multidimensional, las 49 proyecciones y documentos con scripts. El proyecto también ofrece las versiones del cuestionario y su clave. El acceso a los registros individuales de los 53.472 participantes quedó sin verificar. ([Artículo de Schwartz y Cieciuch](https://pubmed.ncbi.nlm.nih.gov/33682477/), [Repositorio OSF del estudio](https://osf.io/w9as3/?view_only=e1f02bf232c34d39b9884398b4f2df63), [Listado de la carpeta de resultados](https://api.osf.io/v2/nodes/w9as3/files/osfstorage/5f437106746a8101b91a8348/?view_only=e1f02bf232c34d39b9884398b4f2df63))

Revisé además el repositorio de un estudio que usó esas 53.472 respuestas como referencia para analizar modelos de lenguaje. El CSV centrado descargable de ese repositorio contiene **40 registros identificados como respuestas de modelos de lenguaje**. El enlace al análisis secundario queda documentado como una pista revisada. ([Estudio secundario](https://mental.jmir.org/2024/1/e55988/), [CSV centrado del análisis secundario](https://osf.io/download/37yp9/?view_only=64a2de0efe604c23889369b0c107300f))

## Cohortes que sí entraron

| Clave en el programa | Datos y procedencia | Filtro y mapeo | Perfiles usados |
| --- | --- | --- | ---: |
| `anglim` | Anglim y Marty. CSV limpio con **15.552** participantes de procesos de selección en Australia. ([Artículo](https://journals.sagepub.com/doi/full/10.1177/19485506241281025), [CSV](https://osf.io/download/z74vt/)) | Se asigna cada nombre de columna a su posición en el PVQ-RR. Verifiqué los 57 ítems completos de 1 a 6 y que las medias de los diez valores usados reproducen las puntuaciones brutas publicadas. ([Diccionario del archivo](https://osf.io/download/p9rwq/), [clave de Schwartz](https://www.researchgate.net/publication/308166496_Coding_and_analyzing_PVQ-RR_data_instructions_for_the_revised_Portrait_Values_Questionnaire)) | 15.552 |
| `anglim-control` | Anglim et al. CSV limpio con **9.690** filas. El artículo incluye 7.884 postulantes y un grupo de comparación de 1.806 personas. ([Artículo](https://www.tandfonline.com/doi/abs/10.1080/1359432X.2021.2008911), [CSV](https://osf.io/download/dqw2u/)) | Se selecciona `context=nonapplicant` y se aplica el mismo mapa de variables. Una persona puntúa igual en los diez valores seleccionados. Los postulantes de este estudio comparten contexto y proveedor con la cohorte principal, por lo que se deja ese estrato fuera de la unión. ([CSV](https://osf.io/download/dqw2u/), [Código](../fuentes.py)) | 1.805 |
| `jakob` | Jakob et al. CSV con **988** registros de un estudio en línea. ([Artículo](https://pure.uva.nl/ws/files/51367811/240_3358_1_PB.pdf), [CSV](https://osf.io/download/kcxmj/)) | Se reproduce la selección etaria del estudio y se reconstruyen las 57 respuestas desde las versiones M y F. Entre los 896 adultos se recuperan **155 respuestas** registradas como cero en las columnas combinadas. Tres perfiles quedan sin valores diferenciados. ([Código del estudio](https://osf.io/download/vtkah/), [CSV](https://osf.io/download/kcxmj/)) | 893 |
| `mifsud` | Mifsud y Sammut. **251 adultos** reclutados por Prolific. El estudio publica un SPSS y el Item Response Warehouse ofrece sus **14.307 respuestas** en CSV largo. ([Artículo](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0288451), [Suplemento original](https://journals.plos.org/plosone/article/file?type=supplementary&id=10.1371/journal.pone.0288451.s001), [Tabla IRW](https://itemresponsewarehouse.org/tables/mifsud_2023_pvq_rr/)) | Se reagrupan las filas por participante. Cada uno aporta una fila final con 57 ítems, ordenados por faceta y número de ítem de acuerdo con la clave. ([CSV largo fijado a la versión de Redivis](https://redivis.com/api/v1/tables/datapages.item_response_warehouse_9%3Av4_0.mifsud_2023_pvq_rr/rows?format=csv), [clave de Schwartz](https://www.researchgate.net/publication/308166496_Coding_and_analyzing_PVQ-RR_data_instructions_for_the_revised_Portrait_Values_Questionnaire)) | 251 |

*Cálculos propios desde los archivos enlazados. El [JSON agregado](../resultados/analisis.json) registra los recuentos, las URL de entrada y los hashes de cada copia utilizada.*

```mermaid
flowchart TD
    H["53.472 · Schwartz y Cieciuch"] --> X["Materiales y resultados<br/>disponibles en OSF"]
    A["15.552 · Australia laboral"] --> M["57 columnas armonizadas"]
    B["1.805 · Australia comparación"] --> M
    C["893 · Jakob"] --> M
    D["251 · Prolific"] --> M
    M --> R["18.501 perfiles adultos<br/>con etiqueta de procedencia"]
    classDef data fill:#281b32,stroke:#a798b8,color:#fff2e0
    classDef context fill:#4d1927,stroke:#e76253,color:#fff2e0
    classDef result fill:#403219,stroke:#f1c35a,color:#fff2e0
    class A,B,C,D,M data
    class H,X context
    class R result
```

La unión se hizo sobre las 57 respuestas en escala entera de 1 a 6, tras comprobar que tienen la misma orientación. Solo conserva el conjunto de valores derivados y la procedencia durante el análisis. En las cohortes con identificador se revisan los duplicados dentro del archivo. La comparación de los 57 patrones completos dio **cero coincidencias exactas entre cohortes** en los archivos analizados. Ese recuento compara respuestas, y las fuentes carecen de un identificador común para identificar a personas que pudieran haber participado en más de un estudio. Se publica únicamente información agregada. ([Adaptadores](../fuentes.py), [resultados y huellas de las fuentes](../resultados/analisis.json))

## Fuentes con otro alcance

- **European Social Survey.** Su escala de 21 ítems mide los diez valores amplios de Schwartz en encuestas nacionales. Una versión para ESS tendría que redefinir la regla en ese nivel. ([Portal de valores ESS](https://ess.sikt.no/en/theme/321b06ad-1b98-4b7d-93ad-ca8a24e8788a/0ad446a2-7069-46a2-a4ac-1878e4c9c0ae/), [documentación del instrumento](https://zis.gesis.org/s/skala/openScale/253?lang=en))
- **CAPE, Tsvetkova et al.** El Item Response Warehouse publica 962 perfiles PVQ-RR de estudiantes de cinco países. La muestra incluye personas de 15 a 29 años. Para incluir a los adultos se necesita verificar la edad al responder y confirmar la correspondencia de los códigos originales de ítems. El archivo SPSS de Zenodo devolvió un 403 en esta revisión. ([Registro](https://doi.org/10.5281/zenodo.24313886), [tabla de valores](https://itemresponsewarehouse.org/tables/tsvetkova_2026_personal_values/), [ficha académica de Tenenbaum](https://www.surrey.ac.uk/people/harriet-tenenbaum))
- **YourMorals.** Un estudio abierto reúne 31.981 respuestas estadounidenses al Schwartz Value Survey de 57 ítems, con otro formato y diez valores amplios. Serviría para una regla adaptada a ese instrumento. ([Artículo y materiales](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0362955))
- **OpenPsychometrics y Johnson-300.** Son alternativas para un Sombrero con rasgos Big Five. OpenPsychometrics ofrece 50 ítems de personalidad y el estudio de Northwestern usó el IPIP-NEO de 300 ítems en Johnson-300. ([OpenPsychometrics](https://openpsychometrics.org/_rawdata/), [Gerlach et al.](https://www.nature.com/articles/s41562-018-0419-z))
- **Baran et al. y Young People Survey.** El primero permite estudiar el quiz de Hogwarts junto con escalas de personalidad. El segundo describe intereses, hábitos y opiniones en una encuesta de jóvenes. ([Baran et al. 2025](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0336123), [Young People Survey](https://www.kaggle.com/datasets/miroslavsabo/young-people-survey))

## Fuentes

- [Schwartz y Cieciuch, validación del PVQ-RR en 49 grupos culturales](https://pubmed.ncbi.nlm.nih.gov/33682477/)
- [OSF, materiales del estudio de Schwartz y Cieciuch](https://osf.io/w9as3/?view_only=e1f02bf232c34d39b9884398b4f2df63)
- [OSF, listado de archivos de resultados del estudio](https://api.osf.io/v2/nodes/w9as3/files/osfstorage/5f437106746a8101b91a8348/?view_only=e1f02bf232c34d39b9884398b4f2df63)
- [JMIR, análisis de valores humanos y modelos de lenguaje](https://mental.jmir.org/2024/1/e55988/)
- [OSF, CSV centrado del análisis secundario](https://osf.io/download/37yp9/?view_only=64a2de0efe604c23889369b0c107300f)
- [Anglim y Marty 2025, Cognitive Ability and Personal Values](https://journals.sagepub.com/doi/full/10.1177/19485506241281025)
- [OSF, CSV limpio de Anglim y Marty](https://osf.io/download/z74vt/)
- [OSF, documentación del CSV de Anglim y Marty](https://osf.io/download/p9rwq/)
- [Schwartz, manual y clave de puntuación del PVQ-RR](https://www.researchgate.net/publication/308166496_Coding_and_analyzing_PVQ-RR_data_instructions_for_the_revised_Portrait_Values_Questionnaire)
- [Anglim et al. 2022, Values assessment for personnel selection](https://www.tandfonline.com/doi/abs/10.1080/1359432X.2021.2008911)
- [OSF, CSV de postulantes y grupo de comparación](https://osf.io/download/dqw2u/)
- [Jakob et al. 2019, The Science Behind the Magic?](https://pure.uva.nl/ws/files/51367811/240_3358_1_PB.pdf)
- [OSF, CSV del estudio de Jakob](https://osf.io/download/kcxmj/)
- [OSF, código de análisis de Jakob](https://osf.io/download/vtkah/)
- [Mifsud y Sammut 2023, Worldviews and the role of social values that underlie them](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0288451)
- [PLOS, suplemento original de Mifsud y Sammut](https://journals.plos.org/plosone/article/file?type=supplementary&id=10.1371/journal.pone.0288451.s001)
- [Item Response Warehouse, tabla de PVQ-RR de Mifsud y Sammut](https://itemresponsewarehouse.org/tables/mifsud_2023_pvq_rr/)
- [Redivis, CSV de los 57 ítems en formato largo](https://redivis.com/api/v1/tables/datapages.item_response_warehouse_9%3Av4_0.mifsud_2023_pvq_rr/rows?format=csv)
- [ESS, módulo de valores humanos](https://ess.sikt.no/en/theme/321b06ad-1b98-4b7d-93ad-ca8a24e8788a/0ad446a2-7069-46a2-a4ac-1878e4c9c0ae/)
- [GESIS, documentación del PVQ-21](https://zis.gesis.org/s/skala/openScale/253?lang=en)
- [Zenodo, estudio de valores y competencia intercultural del proyecto CAPE](https://doi.org/10.5281/zenodo.24313886)
- [Item Response Warehouse, tabla PVQ-RR de CAPE](https://itemresponsewarehouse.org/tables/tsvetkova_2026_personal_values/)
- [Universidad de Surrey, ficha académica de Harriet Tenenbaum](https://www.surrey.ac.uk/people/harriet-tenenbaum)
- [Bazaz et al., Seasonal cycles in basic human values, YourMorals](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0362955)
- [OpenPsychometrics, catálogo de datos](https://openpsychometrics.org/_rawdata/)
- [Gerlach et al. 2018, estudio de los tipos de personalidad](https://www.nature.com/articles/s41562-018-0419-z)
- [Baran et al. 2025, Harry Potter and personality assessment](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0336123)
- [Sabo, Young People Survey](https://www.kaggle.com/datasets/miroslavsabo/young-people-survey)
