# LuzmiLAB · Farmacias y boticas

Aplicación React y TypeScript para Cloudflare Pages con Pages Functions y PostgreSQL de Supabase. Los usuarios se gestionan desde la aplicación mediante sesiones propias. No se requiere una cuenta de ChatGPT. La URL definitiva se obtiene al desplegar.

## Publicación inicial

1. En GitHub crea un repositorio privado nuevo llamado luzmilab en la cuenta lab-creativo. Sube el contenido descomprimido del paquete de código en la raíz, incluido functions/api/[op].js. Nunca subas Inicio-128.sql, Agregar-35.sql, bases SQLite ni archivos de contraseñas. El archivo database.sql del repositorio solo contiene la estructura y las funciones.
2. En Supabase crea un proyecto independiente con el plan Free. En SQL Editor ejecuta una vez el archivo privado Inicio-128.sql. Incluye la estructura y los 128 registros. Guarda la clave generada para admin en un gestor de contraseñas. Esta carga inicial parte de las fotos, sin actividad de prueba. No la ejecutes sobre una instalación activa. Si ya cargaste los 93 registros anteriores en Supabase, usa únicamente Agregar-35.sql tras hacer una copia de seguridad.
3. En Cloudflare abre Workers & Pages, crea una aplicación de Pages con integración Git y autoriza solo el repositorio privado luzmilab. Selecciona la rama main, usa npm run build y la carpeta dist. Node 22.16 o superior. Las funciones se detectan desde la raíz. No subas dist de forma aislada.
4. En la configuración de producción de Pages añade SUPABASE_URL con la URL HTTPS del proyecto y SUPABASE_SECRET_KEY como secreto cifrado de servidor, con la clave secreta de Supabase. Nunca uses prefijo VITE_ para esos valores. No los copies a vistas previas de ramas. Guarda y vuelve a desplegar. Mantén un proyecto Supabase exclusivo para este sistema, ya que la clave de servidor tiene privilegios amplios.
5. Abre la dirección HTTPS asignada por Pages, entra con admin y cambia la clave en Administración. Crea las cuentas de los representantes y asigna las zonas. Prueba los permisos desde otro navegador antes de añadir datos nuevos. No introduzcas datos de pacientes. La dirección es pública, el directorio está protegido y el catálogo comercial PDF es público.

## Verificaciones

Con Node 22.16 o superior usa npm ci, npm test y npm run build. Comprueba la compilación de funciones con npx wrangler pages functions build --outfile ../worker.js. La base almacena el estado de un equipo pequeño con control de versiones para evitar sobrescrituras simultáneas. Configura copias de respaldo fuera del sitio. Los planes gratuitos están sujetos a cuotas, condiciones y posibles pausas por inactividad.

## Seguridad antes del uso real

La aplicación requiere la URL estándar https://IDENTIFICADOR.supabase.co. Protege las cuentas de GitHub, Supabase y Cloudflare con doble factor. La aplicación utiliza contraseña y sesión individual, sin segundo factor propio. Protege también los equipos y las exportaciones Excel. Valida el aislamiento de carteras con dos usuarios en producción y prueba una restauración desde un respaldo antes de utilizar la cartera real.

El paquete ligero incluye las 26 fichas e imágenes. Para activar la descarga del PDF original coloca el archivo catalogo.pdf en public antes de compilar. Ese PDF se sirve públicamente. Nunca guardes documentos privados en public.
