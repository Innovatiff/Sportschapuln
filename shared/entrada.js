/* Abre la versión que toca según el aparato */
location.replace(matchMedia('(max-width:640px),(pointer:coarse) and (max-width:900px)').matches ? 'telefono/index.html' : 'computadora/index.html');
