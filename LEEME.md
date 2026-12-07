# Área Administrativa · KYMBAYA

Abre **INICIAR.bat** con doble clic. El sistema utiliza Node.js y se abre en http://127.0.0.1:5188. Mantén abierta la consola mientras usas la aplicación. Los módulos funcionan desde este equipo y el servidor escucha únicamente en la interfaz local.

## Operación

- **Clientes** registra nombre, local, enlace de Google Maps, fecha visitada, estado, contacto, próxima acción y fecha de seguimiento. El resumen muestra seguimientos programados para hoy o vencidos.
- **Contabilidad** guarda ventas y gastos en COP. Una venta vinculada a inventario necesita existencias confirmadas y una cantidad positiva. Al editarla, se aplica la diferencia. Al eliminarla, se restituyen las unidades. Los gastos quedan como movimientos independientes.
- **Inventario** permite editar SKU, costo, precio y existencias. Una ficha sin stock confirmado aparece «Por verificar». El campo en blanco representa una cantidad desconocida y el cero representa una cantidad confirmada.
- **Asistente** acepta comandos para crear, editar o eliminar registros, agregar columnas de texto, renombrar tablas y consultar un resumen. Confirma cada propuesta en el chat para aplicarla. Puedes pulsar un ejemplo y cambiar sus valores.
- **Respaldo** descarga una copia JSON. El archivo de trabajo se crea en `datos/administracion.json` al guardar el primer cambio. Para restaurar un respaldo, cierra el servidor y reemplaza ese archivo con la copia descargada.

### Conectar un modelo de IA

Con Node.js y una clave propia en la variable de entorno `OPENAI_API_KEY`, inicia la aplicación desde esa sesión. Se puede definir `AREA_AI_MODEL` para elegir el modelo. En el chat, activa el permiso de envío para la solicitud que quieras interpretar con el modelo conectado. La integración envía el texto y el esquema de campos. La búsqueda de registros y la ejecución de cambios se hacen en el servidor local. Los comandos locales funcionan sin conexión y sin clave.

## Revisión de las fuentes

| Fuente | Hallazgo y uso |
| --- | --- |
| KYMBAYA · CRM KYMBAYA | El código inicial contiene datos de demostración. Los registros sincronizados, si los hay, residen en el navegador que usó el CRM. |
| KYMBAYA · APP AGENTE SIGUIENTE PASO y QUIENES SOMOS | La base de conocimiento resume la identidad visual, las unidades de negocio y el flujo comercial. Se reutilizó el logo del asistente y su paleta. |
| KYMBAYA · Productos seleccionados Codex | El informe y su CSV contienen referencias de investigación. Se cargaron las referencias destacadas del informe como catálogo por verificar. |
| KYMBAYA · PRODUCTOS TIENDA VIRTUAL | La carpeta estaba vacía. |
| KYMBAYA · Agent, Studio, Video Studio y Videos explicativos | Los archivos de trabajo y documentación corresponden a producción de contenido, herramientas de edición y materiales promocionales. Se revisaron sus índices y documentos de referencia. |
| Escritorio · REVISAR · LEO_CRM_Prospeccion_Local_Tulua.xlsx | Las hojas de prospectos e historial contienen estructura y encabezados. De aquí salen el seguimiento, la próxima acción y varios estados comerciales. |
| Escritorio · REVISAR · REGISTROS CLIENTES.xlsx | Las hojas de Camilo incluyen trabajos y abonos históricos. Su pertenencia a la operación de KYMBAYA queda pendiente de verificar. |
| Escritorio · REVISAR · DROPSHIPPING KIMBAYA GROUP y RUTAS | Contienen manuales, material visual, guías de servicios y una ficha de producto H001. Se registró la ficha H001 como referencia con stock por verificar. |
| Escritorio · REVISAR · Ahorro, hábitos, documentos personales y Soy la Tradición | Se revisó la estructura de archivos y las hojas de las plantillas. Corresponden a finanzas personales, hábitos, aprendizaje u otro proyecto. |

La carga inicial contiene las referencias del catálogo. Los clientes y los movimientos se pueden registrar desde sus respectivos formularios. Para la revisión se priorizaron los libros de trabajo y los documentos vinculados a operación, marca y catálogo. Los archivos de producción audiovisual, las dependencias y los materiales personales se clasificaron por carpeta y tipo.
