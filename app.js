document.addEventListener('DOMContentLoaded', function() {
  const loginBtn = document.getElementById('loginBtn');
  const loginModal = document.getElementById('loginModal');
  const closeModal = document.getElementById('closeModal');

  if (loginBtn && loginModal && closeModal) {
    loginBtn.onclick = function() {
      loginModal.style.display = 'block';
    };
    closeModal.onclick = function() {
      loginModal.style.display = 'none';
    };
    window.onclick = function(event) {
      if (event.target === loginModal) {
        loginModal.style.display = 'none';
      }
    };
  }

  // Footer: nombre y fecha actuales (formato es-MX)
  const footerName = document.getElementById('footerName');
  const footerDate = document.getElementById('footerDate');
  if (footerName) footerName.textContent = 'Desarrollado por: Luis Fernando Barragan Medina';
  if (footerDate) {
    const hoy = new Date();
    footerDate.textContent = hoy.toLocaleDateString('es-MX', { day: '2-digit', month: 'long', year: 'numeric' });
  }

  // Leer credenciales guardadas para mostrarlas ======
  const savedLogin = localStorage.getItem('login');
  const savedPass  = localStorage.getItem('password');

  // Pintar el nombre de usuario en el navbar (si existe)
  const userNameSpan = document.getElementById('userName');
  if (userNameSpan && savedLogin) userNameSpan.textContent = savedLogin;

  // Prellenar el formulario si está presente en el DOM
  const loginInput = document.getElementById('login');
  const passInput  = document.getElementById('password');
  if (loginInput && savedLogin) loginInput.value = savedLogin;
  if (passInput  && savedPass)  passInput.value  = savedPass;
});

// Capturamos el formulario (puede no existir en About)
const form = document.getElementById('formLogin');

// Escuchamos el evento "submit" SOLO si hay formulario
if (form) {
  form.addEventListener('submit', async (e) => {
    e.preventDefault(); // evita que la página se recargue

    // Obtener los valores escritos por el usuario
    const login = document.getElementById('login').value;
    const contrasena = document.getElementById('password').value;

    // Enviar los datos al servidor usando fetch + async/await
    try {
      const res = await fetch('http://localhost:3000/api/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          cuenta: login,      // nombre del campo esperado por el backend
          contrasena: contrasena
        })
      });

      // Intentamos parsear el JSON (puede fallar si el servidor responde vacío)
      let data;
      try {
        data = await res.json();
      } catch (parseErr) {
        console.warn('Respuesta no JSON del servidor', parseErr);
        data = {};
      }

      // Revisar la respuesta
      if (res.ok) {
        const cuenta = data.usuario?.cuenta;
        if (cuenta) {
          Swal.fire({
            icon: 'success',
            title: 'Acceso permitido',
            text: cuenta,
            confirmButtonText: 'Continuar'
          });

          console.log('Usuario recibido:', data.usuario);

          // mostrar el nombre junto al candado
          const userNameSpan = document.getElementById('userName');
          if (userNameSpan) userNameSpan.textContent = cuenta;

          // Guardar credenciales en localStorage
          localStorage.setItem('login', login);
          localStorage.setItem('password', contrasena);

          // cerrar modal automáticamente
          const loginModal = document.getElementById('loginModal');
          if (loginModal) loginModal.style.display = 'none';
        } else {
          console.warn('200 OK sin usuario:', data);
          Swal.fire({
            icon: 'warning',
            title: 'Respuesta incompleta',
            text: 'No se permite el acceso.',
          });
        }
      } else {
        Swal.fire({
          icon: 'error',
          title: `Error ${res.status}`,
          text: data?.error ?? res.statusText,
        });

        // limpiar los campos del formulario tras error
        const loginInput = document.getElementById('login');
        const passInput = document.getElementById('password');
        if (loginInput) loginInput.value = '';
        if (passInput)  passInput.value  = '';
      }
    } catch (err) {
      console.error('Error al conectar con el servidor:', err);
      Swal.fire({
        icon: 'error',
        title: 'Error de conexión',
        text: 'No fue posible contactar el servidor.',
      });
    }
  });
}
