PROYECTO: RED DE BICICLETAS - AUTENTICACIÓN, VERIFICACIÓN POR EMAIL Y API JWT

REQUISITOS PREVIOS:
1. Node.js instalado.
2. MongoDB corriendo localmente en mongodb://127.0.0.1:27017/red_bicicletas (puede verificarse en MongoDB Compass).

INSTALACIÓN Y EJECUCIÓN EN WINDOWS:
1. Extraer este archivo ZIP en una carpeta (por ejemplo: C:\Users\TuUsuario\Downloads\red-bicicletas-auth).
2. Abrir la terminal en esa carpeta y ejecutar:
   npm.cmd install
3. Iniciar el servidor en modo desarrollo:
   npm.cmd run devstart
4. Abrir en el navegador: http://localhost:3000

GUÍA DE PRUEBA DE LOS 10 CRITERIOS:
- Criterio 1 (Modelo Usuario): Revisar models/usuario.js (email, password, passwordResetToken, passwordResetTokenExpires, verificado).
- Criterio 2 (Modelo Token): Revisar models/token.js (_userId, token, createdAt con expiración).
- Criterio 3 y 4 (Emails y verificación): Al registrar un usuario en /usuarios/create, se envía un correo con Ethereal Email. El enlace de vista previa del correo aparece tanto en la consola como en un banner azul en /login. Haz clic en el enlace para verificar la cuenta.
- Criterio 5 (Vistas): /login, /usuarios/create, /forgotPassword, /resetPassword/:token.
- Criterio 6 (Passport): Revisar config/passport.js (passport.serializeUser y passport.deserializeUser).
- Criterio 7 y 8 (Credenciales y protección de URLs): Si intentas entrar a http://localhost:3000/bicicletas o http://localhost:3000/usuarios sin iniciar sesión, el middleware loggedIn te redirige automáticamente a /login. Prueba ingresar con clave incorrecta (muestra alerta) y luego con la clave correcta.
- Criterio 9 y 10 (Postman + JWT): Importa el archivo postman/Red_Bicicletas_Auth_API.postman_collection.json en Postman:
  1) Ejecuta "GET Bicicletas SIN Token" -> devuelve 401 Unauthorized.
  2) Ejecuta "POST Autenticar Usuario - Credenciales Correctas" con el email y password de tu usuario ya verificado -> devuelve el token JWT y lo guarda en la variable {{jwt_token}}.
  3) Ejecuta "GET Bicicletas CON Token JWT Válido" (enviando header x-access-token) -> devuelve el listado de bicicletas de MongoDB.
