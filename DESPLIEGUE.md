# Publicar el Área Administrativa

## Supabase

1. Abre el proyecto `kymbaya-admin` en [Supabase](https://supabase.com/dashboard).
2. En **SQL Editor**, pulsa **New query**. Abre `supabase/01_instalar.sql` en el Bloc de notas, copia todo el contenido al editor y pulsa **Run**. La instalación crea el espacio de datos y restringe el acceso directo desde el navegador.
3. Abre una consulta nueva y ejecuta `datos/02_importar_datos_locales.sql` del mismo modo, antes de registrar información en la web. Contiene los clientes y el inventario del computador. Guárdalo en privado. El SQL cancela la importación si la base ya recibió cambios.
4. En **Authentication → Users → Add user**, selecciona **Create new user**. Usa tu correo y elige una contraseña para la aplicación. Si aparece **Auto Confirm User**, actívalo para la cuenta que estás creando manualmente. Una vez creada, copia su **User UID**.
5. En la configuración general o de proveedores de **Authentication**, desactiva **Allow new users to sign up**. La aplicación autoriza exclusivamente el UID indicado en Cloudflare.
6. En el botón **Connect** copia el **Project URL**. En **Settings → API Keys** ubica la clave **Publishable** y la **Secret**. Conserva la clave secreta para pegarla directamente en Cloudflare.

## GitHub

1. Instala [GitHub Desktop](https://desktop.github.com/) e inicia sesión.
2. Pulsa **File → Add Local Repository** y elige únicamente `C:\LEANDRO\Kymbaya\AREA ADMINISTRATIVA`.
3. Si Desktop indica que aún no es un repositorio, créalo en esa misma carpeta. Comprueba que el directorio seleccionado contiene `public`, `functions` y `supabase`. La lista de cambios debe excluir `datos`.
4. En **Changes**, escribe un resumen del cambio y pulsa **Commit to main**. Si ya existe un commit inicial, omite este paso.
5. Pulsa **Publish repository**, usa el nombre `kymbaya-admin` y marca **Keep this code private**. Comprueba en GitHub que el repositorio es **Private**, la rama es `main` y aparecen las carpetas `public` y `functions`.

## Cloudflare Pages

1. Entra en [Cloudflare](https://dash.cloudflare.com/) y abre **Workers & Pages → Create application**. Busca el enlace **Pages**, **Continue to Pages** o **Get started**.
2. Pulsa **Import an existing Git repository**, conecta GitHub y concede acceso al repositorio `kymbaya-admin`. Selecciónalo.
3. Configura el despliegue con estos valores.

| Campo | Valor |
| --- | --- |
| Project name | `kymbaya-admin` o un nombre disponible |
| Production branch | `main` |
| Framework preset | `None` |
| Build command | `exit 0` |
| Build output directory | `public` |
| Root directory | Vacío, raíz del repositorio |

4. Pulsa **Save and Deploy**. En el proyecto, abre **Settings → Variables and Secrets** y configura estos valores en **Production**.

| Nombre exacto | Valor | Tipo |
| --- | --- | --- |
| `SUPABASE_URL` | Project URL de Supabase, empieza con `https://` | Text |
| `SUPABASE_PUBLISHABLE_KEY` | Clave que empieza con `sb_publishable_` | Text |
| `SUPABASE_SECRET_KEY` | Clave que empieza con `sb_secret_` | Secret |
| `ADMIN_USER_ID` | User UID de cada usuario autorizado, separados por coma | Text |
| `OPENAI_API_KEY` | Clave propia de OpenAI, opcional | Secret |

5. Si agregaste la configuración después del primer despliegue, entra en **Deployments** y usa **Retry deployment** sobre el despliegue de producción, o publica un nuevo commit a `main`.
6. Abre la URL `pages.dev` que indique Cloudflare. Inicia sesión con tu usuario de Supabase. Comprueba que aparecen los clientes importados. En una ventana privada, comprueba que la app solicita iniciar sesión y que `/api/backup` responde que necesitas iniciar sesión.
7. En futuras actualizaciones, guarda los cambios en la carpeta, haz **Commit to main** y **Push origin** en GitHub Desktop. Cloudflare desplegará automáticamente ese commit. Los datos permanecen en Supabase. Configura las claves solo en **Production** para que las vistas previas de otras ramas queden desconectadas de la base real.

Si utilizas la versión web, registra allí los nuevos movimientos. La versión de Windows conserva una base local independiente.

[Integración de GitHub con Pages](https://developers.cloudflare.com/pages/configuration/git-integration/github-integration/) · [Configuración de Pages](https://developers.cloudflare.com/pages/configuration/build-configuration/) · [Claves de Supabase](https://supabase.com/docs/guides/getting-started/api-keys)
