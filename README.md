## Preguntas de Reflexión (EN SUS PROPIAS PALABRAS)

### Conceptuales:

1. **¿Qué vulnerabilidades de seguridad previenen las cookies HTTP-only que localStorage no puede prevenir? Crea una analogia de ejemplo para tu explicación**

   Bueno, las cookies HTTP-only evitan que el código JavaScript malo acceda a ellas, cosa que localStorage no hace porque está abierto a cualquier script. Es como si localStorage fuera una caja abierta en la calle donde cualquiera puede meter la mano, mientras que las cookies HTTP-only son como una caja fuerte que solo el servidor puede abrir. Por ejemplo, imagina que tienes una llave mágica para tu casa guardada en localStorage; si un ladrón hackea tu navegador, puede robarla y entrar. Pero si está en una cookie HTTP-only, es como si la llave estuviera en una bóveda que solo tú (el servidor) puedes usar, sin que el ladrón la vea.

2. **¿Por qué es importante el atributo `sameSite: 'strict'` en las cookies?** Investiga: ¿Qué es un ataque CSRF (explica con una analogía) y cómo lo previene este atributo?

   El atributo `sameSite: 'strict'` es importante porque evita que las cookies se envíen automáticamente en peticiones de otros sitios, lo que previene ataques CSRF. Un ataque CSRF es como si alguien te engaña para que firmes un papel sin leerlo; por ejemplo, estás en un sitio malo que hace una petición a tu banco fingiendo ser tú, y si no tienes protección, el banco cree que eres tú y transfiere dinero. Con `sameSite: 'strict'`, es como si el banco solo aceptara firmas que vengan directamente de ti, no de un intermediario.

3. **¿En qué escenarios NO sería recomendable usar cookies para autenticación, explica porque?**

   No sería recomendable usar cookies si la app es una SPA (single-page application) que cambia mucho de dominio o si hay problemas con CORS, porque las cookies pueden no viajar bien entre dominios. También si quieres algo más flexible como tokens JWT en localStorage para apps móviles. Es porque las cookies están atadas al navegador y al dominio, y si no manejas bien el backend, pueden causar problemas de seguridad o usabilidad, como cuando el usuario borra cookies y pierde todo.

### Técnicas:

4. **¿Qué pasaría si olvidas agregar `credentials: 'include'` en las peticiones fetch del frontend?** Experimenta: Elimina temporalmente esta línea y describe el comportamiento observado.

   Si olvidas `credentials: 'include'`, las cookies no se envían con la petición, así que el servidor no sabe quién eres y te trata como anónimo. Cuando lo probé, eliminándolo, el login fallaba porque el backend no recibía la cookie de sesión, y me salía un error de no autorizado. Es como intentar entrar a una fiesta con invitación pero sin mostrarla.

5. **¿Por qué necesitamos configurar CORS con `credentials: true` en el backend?** Investiga: ¿Qué política de seguridad del navegador está en juego aquí?

   Necesitamos `credentials: true` en CORS porque el navegador tiene una política que bloquea cookies en peticiones cross-origin por defecto, para evitar robos. Sin eso, aunque mandes cookies, el navegador las ignora. Es como una regla de seguridad que dice "no aceptes regalos de extraños", y con esto le dices al navegador que confíe en ese origen específico.

6. **¿Cómo afecta el uso de cookies a la arquitectura si decides separar frontend y backend en dominios diferentes?** Investiga sobre cookies de terceros y las restricciones del navegador.

   Si separas frontend y backend en dominios distintos, las cookies se convierten en "de terceros", y el navegador las bloquea por privacidad, como en Safari o Chrome. Afecta la arquitectura porque tienes que usar tokens en headers en vez de cookies, o configurar dominios compartidos. Es como si tuvieras dos casas separadas y no pudieras usar la misma llave; tienes que encontrar otra forma de conectarlas sin violar reglas.

### Casos Prácticos:

7. **Si estas implementando un mecanismo de "recordarme":**
   - ¿Cómo modificarías `maxAge` de la cookie?
   - ¿Qué consideraciones de seguridad debes tener?

   Para "recordarme", pondría `maxAge` a algo largo, como 30 días, en vez de la sesión normal. Pero en seguridad, debo asegurarme de que no sea eterno para evitar riesgos si roban la cookie, y quizás agregar un refresh token. Es como dejar la puerta abierta por más tiempo, pero con una alarma extra.

8. **Maneja la expiración del token de forma elegante:**
   - ¿Cómo manejarías a nivel de UX (experiencia de usuario) la expiración del token?
   - ¿Cómo redirigirías al login sin perder el contexto de lo que estaba haciendo?

   A nivel UX, mostraría un mensaje amigable como "Tu sesión expiró, por favor vuelve a loguearte" y redirigiría al login, guardando lo que estaba haciendo en localStorage para restaurarlo después. Es como pausar un video y reanudarlo luego.

### Debugging:

9. **Imagina que recibes el error "Cannot set headers after they are sent to the client":**
    - ¿Qué podría estar causándolo en el contexto de cookies?
    - ¿En qué orden deben ejecutarse `res.cookie()` y `res.json()`?

   Podría ser porque intentas setear la cookie después de enviar la respuesta con `res.json()`. Deben ejecutarse en orden: primero `res.cookie()`, luego `res.json()`, porque una vez enviada la respuesta, no puedes cambiar headers.

10. **Las cookies no se están guardando en el navegador:**
    - Lista 3 posibles causas y cómo verificarias cada una (algunas causas podrían tener mas de una solución)

    1. El dominio no coincide: Verifica en DevTools si la cookie tiene el path correcto.
    2. HTTP-only o secure flags mal configurados: Chequea en el backend si están bien, y prueba en HTTPS.
    3. CORS no permite credentials: Mira la consola por errores de CORS y ajusta el backend.

### Arquitectura:

11. **Compara localStorage vs Cookies:**
    - Crea una tabla con al menos 5 criterios de comparación
    - ¿Describe un caso específico en el que usarías cada uno respectivamente y porque?

    | Criterio          | localStorage                  | Cookies                          |
    |-------------------|-------------------------------|----------------------------------|
    | Almacenamiento    | Hasta 5-10MB                 | Pequeño, ~4KB                    |
    | Acceso JS         | Sí, fácil                     | No, si HTTP-only                |
    | Envío automático  | No                            | Sí, con peticiones               |
    | Seguridad         | Menos seguro, vulnerable XSS  | Más seguro con flags             |
    | Persistencia      | Hasta que borres              | Configurable con expiración      |

    Usaría localStorage para guardar preferencias de usuario en una app offline, porque es fácil acceder desde JS. Cookies para autenticación, porque se envían automáticamente y son más seguras contra ataques.

12. **Diseña una estrategia de migración (en algún ámbito, stack tecnológico, infraestructura, dominio, etc) para una aplicación en producción:**
    - ¿Cómo harías la transición sin afectar a usuarios activos? Describe con un ejemplo práctico en el ámbito seleccionado
    - ¿Qué pasos de rollback implementarías?

    En migración de dominio, usaría redirecciones 301 graduales y un proxy para manejar ambos dominios temporalmente, notificando a usuarios. Por ejemplo, si cambio de oldsite.com a newsite.com, primero redirijo el 10% del tráfico y monitoreo, luego más. Para rollback, tendría backups de DNS y código para revertir rápido si hay errores.