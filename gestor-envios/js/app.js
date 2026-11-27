/**
 * Gestor de Envíos - Lógica principal de la aplicación
 * Comunicación con API: http://localhost/proyecto-react/api_proy/index.php/
 */

const app = {
  // Estado de la aplicación
  estado: {
    usuario: null,
    token: null,
    productos: [],
    envios: [],
    enviosFiltrados: [],
    productoSeleccionado: null,
    productosEnEnvio: [], // productos agregados al envío actual
    paginaActual: 1,
    paginasTotales: 1,
    itemsPorPagina: 10,
    vistaActual: 'dashboard'
  },

  // Referencias a elementos del DOM
  els: {},

  // ============ INICIALIZACIÓN ============
  init() {
    this.cacheElementos();
    this.configurarNavegacion();
    this.configurarEventos();
    this.mostrarVista('dashboard');
    this.verificarSesion();
  },

  cacheElementos() {
    this.els = {
      // Navegación
      sidebar: document.getElementById('sidebar'),
      btnMenu: document.getElementById('btn-menu'),
      navLinks: document.querySelectorAll('.nav-link'),
      navLogin: document.getElementById('nav-login'),
      navLogout: document.getElementById('nav-logout'),
      userName: document.getElementById('user-name'),
      pageTitle: document.getElementById('page-title'),

      // Vistas
      views: document.querySelectorAll('.view'),
      viewDashboard: document.getElementById('view-dashboard'),
      viewProductos: document.getElementById('view-productos'),
      viewNuevoEnvio: document.getElementById('view-nuevo-envio'),
      viewEnvios: document.getElementById('view-envios'),
      viewSeguimiento: document.getElementById('view-seguimiento'),
      viewDetalleEnvio: document.getElementById('view-detalle-envio'),

      // Dashboard stats
      statTotal: document.getElementById('stat-total'),
      statPendiente: document.getElementById('stat-pendiente'),
      statPreparacion: document.getElementById('stat-preparacion'),
      statDespachado: document.getElementById('stat-despachado'),
      statEntregado: document.getElementById('stat-entregado'),
      statInconveniente: document.getElementById('stat-inconveniente'),
      dashboardTableBody: document.getElementById('dashboard-table-body'),

      // Productos
      productosTableBody: document.getElementById('productos-table-body'),
      productoBuscar: document.getElementById('producto-buscar'),
      productosLoading: document.getElementById('productos-loading'),
      productosPaginacion: document.getElementById('productos-paginacion'),

      // Nuevo envío
      formNuevoEnvio: document.getElementById('form-nuevo-envio'),
      envioMensaje: document.getElementById('envio-mensaje'),
      productosSeleccionados: document.getElementById('productos-seleccionados'),
      btnAgregarProducto: document.getElementById('btn-agregar-producto'),

      // Envíos list
      enviosTableBody: document.getElementById('envios-table-body'),
      enviosLoading: document.getElementById('envios-loading'),
      filtroEstado: document.getElementById('filtro-estado'),
      buscarSeguimiento: document.getElementById('buscar-seguimiento'),
      enviosPaginacion: document.getElementById('envios-paginacion'),

      // Seguimiento
      seguimientoCodigo: document.getElementById('seguimiento-codigo'),
      btnBuscarSeguimiento: document.getElementById('btn-buscar-seguimiento'),
      seguimientoResultado: document.getElementById('seguimiento-resultado'),
      detCodigo: document.getElementById('det-codigo'),
      detEstado: document.getElementById('det-estado'),
      detDestinatario: document.getElementById('det-destinatario'),
      detDireccion: document.getElementById('det-direccion'),
      detFechaCreacion: document.getElementById('det-fecha-creacion'),
      detFechaEstimada: document.getElementById('det-fecha-estimada'),
      historialTimeline: document.getElementById('historial-timeline'),

      // Detalle envío
      detalleEnvioContenido: document.getElementById('detalle-envio-contenido'),

      // Modal producto
      modalProducto: document.getElementById('modal-producto'),
      modalProductoBuscar: document.getElementById('modal-producto-buscar'),
      modalProductosLista: document.getElementById('modal-productos-lista'),

      // Toast
      toast: document.getElementById('toast')
    };
  },

  // ============ NAVEGACIÓN ============
  configurarNavegacion() {
    // Toggle sidebar en móvil
    this.els.btnMenu.addEventListener('click', () => {
      this.els.sidebar.classList.toggle('active');
    });

    // Cerrar sidebar al hacer clic en un enlace (móvil)
    this.els.navLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        const target = e.currentTarget.dataset.nav;
        if (target === 'logout') {
          this.cerrarSesion();
          return;
        }
        if (target === 'login') {
          this.mostrarLogin();
          return;
        }
        this.navegar(target);
        this.els.sidebar.classList.remove('active');
      });
    });
  },

  configurarEventos() {
    // Eventos de productos
    this.els.productoBuscar.addEventListener('input', (e) => {
      clearTimeout(this.els.productoBuscar.timer);
      this.els.productoBuscar.timer = setTimeout(() => {
        this.cargarProductos(e.target.value);
      }, 300);
    });

    // Eventos de envíos
    this.els.filtroEstado.addEventListener('change', () => {
      this.cargarEnvios();
    });
    this.els.buscarSeguimiento.addEventListener('input', (e) => {
      clearTimeout(this.els.buscarSeguimiento.timer);
      this.els.buscarSeguimiento.timer = setTimeout(() => {
        this.cargarEnvios();
      }, 300);
    });

    // Evento formulario nuevo envío
    this.els.formNuevoEnvio.addEventListener('submit', (e) => {
      e.preventDefault();
      this.registrarEnvio();
    });

    // Botón agregar producto al envío
    this.els.btnAgregarProducto.addEventListener('click', () => {
      this.abrirModalProducto();
    });

    // Botón buscar seguimiento
    this.els.btnBuscarSeguimiento.addEventListener('click', () => {
      this.buscarSeguimiento();
    });
    this.els.seguimientoCodigo.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') this.buscarSeguimiento();
    });

    // Fecha mínima estimada (hoy)
    const hoy = new Date().toISOString().split('T')[0];
    const fechaInput = this.els.formNuevoEnvio.querySelector('input[name="fecha_estimada_entrega"]');
    if (fechaInput) fechaInput.min = hoy;
  },

  // ============ VISTAS ============
  navegar(vista) {
    this.mostrarVista(vista);
  },

  mostrarVista(vista) {
    // Ocultar todas las vistas
    this.els.views.forEach(v => v.classList.remove('active'));
    this.els.views.forEach(v => v.classList.add('hidden'));

    // Mostrar la vista solicitada
    const viewEl = document.getElementById(`view-${vista}`);
    if (viewEl) {
      viewEl.classList.remove('hidden');
      viewEl.classList.add('active');
    }

    // Actualizar título y menú activo
    this.els.navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.dataset.nav === vista) link.classList.add('active');
    });

    const titulos = {
      dashboard: 'Panel Principal',
      productos: 'Productos',
      'nuevo-envio': 'Nuevo Envío',
      envios: 'Mis Envíos',
      seguimiento: 'Seguimiento',
      'detalle-envio': 'Detalle de Envío'
    };
    this.els.pageTitle.textContent = titulos[vista] || 'Panel Principal';
    this.estado.vistaActual = vista;

    // Cargar datos según la vista
    switch (vista) {
      case 'dashboard':
        this.cargarDashboard();
        break;
      case 'productos':
        this.cargarProductos();
        break;
      case 'envios':
        this.cargarEnvios();
        break;
      case 'seguimiento':
        this.limpiarSeguimiento();
        break;
    }
  },

  // ============ SESIÓN ============
  verificarSesion() {
    const token = localStorage.getItem('token');
    const usuario = localStorage.getItem('usuario');
    if (token && usuario) {
      this.estado.token = token;
      this.estado.usuario = JSON.parse(usuario);
      this.els.userName.textContent = this.estado.usuario.nombre || 'Usuario';
      this.els.navLogin.style.display = 'none';
      this.els.navLogout.style.display = 'flex';
    } else {
      this.els.navLogin.style.display = 'flex';
      this.els.navLogout.style.display = 'none';
    }
  },

  async iniciarSesion(email, password) {
    try {
      const datos = await api.login(email, password);
      this.estado.token = datos.token;
      this.estado.usuario = datos.usuario;
      localStorage.setItem('token', datos.token);
      localStorage.setItem('usuario', JSON.stringify(datos.usuario));
      this.verificarSesion();
      this.mostrarVista('dashboard');
      this.mostrarToast('Sesión iniciada correctamente', 'exito');
    } catch (error) {
      this.mostrarToast(error.message || 'Error al iniciar sesión', 'error');
    }
  },

  async registrarUsuario(datos) {
    try {
      const resultado = await api.registrar(datos);
      this.mostrarToast('Usuario registrado correctamente. Ya puede iniciar sesión.', 'exito');
      return resultado;
    } catch (error) {
      this.mostrarToast(error.message || 'Error al registrar usuario', 'error');
      throw error;
    }
  },

  cerrarSesion() {
    this.estado.token = null;
    this.estado.usuario = null;
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    this.verificarSesion();
    this.mostrarVista('dashboard');
    this.mostrarToast('Sesión cerrada', 'info');
  },

  mostrarLogin() {
    // Mostrar un formulario de login simple
    const html = `
      <div class="form-container" style="max-width:400px;margin:0 auto;">
        <h2 style="color:var(--azulOscuro);margin-bottom:20px;">Iniciar Sesión</h2>
        <div class="form-group">
          <label>Email</label>
          <input type="email" id="login-email" placeholder="comprador@test.com" required>
        </div>
        <div class="form-group">
          <label>Contraseña</label>
          <input type="password" id="login-password" placeholder="••••••••" required>
        </div>
        <div class="form-actions">
          <button type="button" class="btn btn-secondary" onclick="app.navegar('dashboard')">Cancelar</button>
          <button type="button" class="btn btn-primary" onclick="app.doLogin()">Ingresar</button>
        </div>
      </div>
    `;
    this.els.viewDashboard.innerHTML = html;
    this.mostrarVista('dashboard');
  },

  async doLogin() {
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    if (!email || !password) {
      this.mostrarToast('Complete todos los campos', 'error');
      return;
    }
    await this.iniciarSesion(email, password);
    this.cargarDashboard();
  },

  // ============ DASHBOARD ============
  async cargarDashboard() {
    try {
      // Intentar obtener envíos (puede fallar sin autenticación)
      let envios = [];
      try {
        envios = await api.obtenerEnvios();
        if (!Array.isArray(envios)) envios = [];
      } catch (e) {
        // Sin autenticación, usar datos vacíos o de ejemplo
        envios = [];
      }

      this.estado.envios = envios;
      this.actualizarEstadisticas(envios);
      this.renderizarDashboardTable(envios);
    } catch (error) {
      console.error('Error cargando dashboard:', error);
    }
  },

  actualizarEstadisticas(envios) {
    const total = envios.length;
    const pendiente = envios.filter(e => e.estado === 'Pendiente').length;
    const preparacion = envios.filter(e => e.estado === 'En preparación').length;
    const despachado = envios.filter(e => e.estado === 'Despachado').length;
    const entregado = envios.filter(e => e.estado === 'Entregado').length;
    const inconveniente = envios.filter(e => e.estado === 'Con inconvenientes').length;

    this.els.statTotal.textContent = total;
    this.els.statPendiente.textContent = pendiente;
    this.els.statPreparacion.textContent = preparacion;
    this.els.statDespachado.textContent = despachado;
    this.els.statEntregado.textContent = entregado;
    this.els.statInconveniente.textContent = inconveniente;
  },

  renderizarDashboardTable(envios) {
    const tbody = this.els.dashboardTableBody;
    tbody.innerHTML = '';

    if (envios.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;color:var(--textoSuave);">No hay envíos registrados.</td></tr>`;
      return;
    }

    // Mostrar los 5 más recientes
    const recientes = envios.slice(0, 5);
    recientes.forEach(envio => {
      const fila = document.createElement('tr');
      const fecha = envio.fecha_creacion ? new Date(envio.fecha_creacion).toLocaleDateString() : '-';
      fila.innerHTML = `
        <td><strong>${envio.codigo_seguimiento || '-'}</strong></td>
        <td>${envio.producto_nombre || '-'}</td>
        <td>${envio.destinatario_nombre || '-'} ${envio.destinatario_apellido || '-'}</td>
        <td><span class="estado-badge estado-${envio.estado.replace(/[^a-zA-Z]/g,'')}">${envio.estado}</span></td>
        <td>${fecha}</td>
        <td>
          <button class="btn btn-outline" style="padding:4px 10px;font-size:12px;" onclick="app.verDetalleEnvio(${envio.id})">Ver</button>
        </td>
      `;
      tbody.appendChild(fila);
    });
  },

  // ============ PRODUCTOS ============
  async cargarProductos(buscar = '') {
    this.els.productosLoading.style.display = 'block';
    this.els.productosTableBody.innerHTML = '';

    try {
      const data = await api.obtenerProductos(50, 0, buscar);
      this.estado.productos = Array.isArray(data) ? data : [];
      this.renderizarProductos(this.estado.productos);
    } catch (error) {
      this.mostrarToast(error.message || 'Error cargando productos', 'error');
      this.els.productosTableBody.innerHTML = `<tr><td colspan="6" style="text-align:center;color:var(--rojo);">Error: ${error.message}</td></tr>`;
    } finally {
      this.els.productosLoading.style.display = 'none';
    }
  },

  renderizarProductos(productos) {
    const tbody = this.els.productosTableBody;
    tbody.innerHTML = '';

    if (productos.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;color:var(--textoSuave);">No se encontraron productos.</td></tr>`;
      return;
    }

    productos.forEach(p => {
      const fila = document.createElement('tr');
      fila.innerHTML = `
        <td>#${p.id}</td>
        <td><strong>${p.titulo}</strong></td>
        <td>${p.descripcion || 'Sin descripción'}</td>
        <td>$${parseFloat(p.precio).toLocaleString()}</td>
        <td>${p.imagen_url ? `<img src="${p.imagen_url}" width="40" height="40" style="border-radius:4px;">` : 'Sin imagen'}</td>
        <td>
          <button class="btn btn-outline" style="padding:4px 10px;font-size:12px;" onclick="app.agregarProductoAEnvío(${p.id}, '${p.titulo}')">Agregar</button>
        </td>
      `;
      tbody.appendChild(fila);
    });
  },

  // ============ GESTIÓN DE PRODUCTOS EN ENVÍO ============
  agregarProductoAEnvío(productoId, productoNombre) {
    // Verificar si ya está agregado
    const existe = this.estado.productosEnEnvio.find(p => p.id === productoId);
    if (existe) {
      this.mostrarToast('Este producto ya está en el envío', 'info');
      return;
    }

    const producto = {
      id: productoId,
      nombre: productoNombre,
      cantidad: 1
    };
    this.estado.productosEnEnvio.push(producto);
    this.renderizarProductosEnEnvio();
    this.mostrarToast('Producto agregado al envío', 'exito');
  },

  removerProductoDeEnvio(index) {
    this.estado.productosEnEnvio.splice(index, 1);
    this.renderizarProductosEnEnvio();
    this.mostrarToast('Producto removido del envío', 'info');
  },

  renderizarProductosEnEnvio() {
    const contenedor = this.els.productosSeleccionados;
    if (this.estado.productosEnEnvio.length === 0) {
      contenedor.innerHTML = `<p class="text-muted">No hay productos seleccionados. Agregue productos desde la pestaña Productos.</p>`;
      return;
    }

    let html = '';
    this.estado.productosEnEnvio.forEach((p, index) => {
      html += `
        <div class="producto-item">
          <div class="producto-info">
            <div class="producto-nombre">${p.nombre}</div>
            <div class="producto-cantidad">Cantidad: <strong>${p.cantidad}</strong></div>
          </div>
          <button class="btn-remover-producto" onclick="app.removerProductoDeEnvio(${index})">×</button>
        </div>
      `;
    });
    contenedor.innerHTML = html;
  },

  abrirModalProducto() {
    this.els.modalProducto.classList.remove('hidden');
    this.cargarProductosModal();
  },

  cerrarModalProducto() {
    this.els.modalProducto.classList.add('hidden');
  },

  async cargarProductosModal() {
    try {
      const data = await api.obtenerProductos(100, 0, '');
      const productos = Array.isArray(data) ? data : [];
      this.renderizarProductosModal(productos);
    } catch (error) {
      this.mostrarToast('Error cargando productos', 'error');
    }
  },

  renderizarProductosModal(productos) {
    const contenedor = this.els.modalProductosLista;
    contenedor.innerHTML = '';

    this.els.modalProductoBuscar.addEventListener('input', (e) => {
      const filtrados = productos.filter(p =>
        p.titulo.toLowerCase().includes(e.target.value.toLowerCase())
      );
      this.renderizarProductosModal(filtrados);
    });

    productos.forEach(p => {
      const item = document.createElement('div');
      item.className = 'producto-modal-item';
      item.innerHTML = `
        <div class="producto-modal-nombre">${p.titulo}</div>
        <div class="producto-modal-desc">${p.descripcion || 'Sin descripción'} - $${parseFloat(p.precio).toLocaleString()}</div>
      `;
      item.onclick = () => {
        this.agregarProductoAEnvío(p.id, p.titulo);
        this.cerrarModalProducto();
      };
      contenedor.appendChild(item);
    });
  },

  // ============ NUEVO ENVÍO ============
  async registrarEnvio() {
    const form = this.els.formNuevoEnvio;
    const formData = new FormData(form);

    const datos = {
      compra_id: parseInt(formData.get('compra_id')),
      direccion_id: parseInt(formData.get('direccion_id')),
      destinatario_nombre: formData.get('destinatario_nombre'),
      destinatario_apellido: formData.get('destinatario_apellido'),
      destinatario_dni: formData.get('destinatario_dni'),
      destinatario_telefono: formData.get('destinatario_telefono'),
      destinatario_email: formData.get('destinatario_email'),
      direccion_calle: formData.get('direccion_calle'),
      direccion_numero: formData.get('direccion_numero'),
      direccion_piso_depto: formData.get('direccion_piso_depto'),
      direccion_ciudad: formData.get('direccion_ciudad'),
      direccion_provincia: formData.get('direccion_provincia'),
      direccion_codigo_postal: formData.get('direccion_codigo_postal'),
      direccion_referencias: formData.get('direccion_referencias'),
      fecha_estimada_entrega: formData.get('fecha_estimada_entrega'),
      productos: this.estado.productosEnEnvio
    };

    // Validar productos
    if (!datos.productos || datos.productos.length === 0) {
      this.mostrarToast('Debe agregar al menos un producto al envío', 'error');
      return;
    }

    // Validar fecha estimada
    const hoy = new Date().toISOString().split('T')[0];
    if (!datos.fecha_estimada_entrega || datos.fecha_estimada_entrega < hoy) {
      this.mostrarToast('La fecha estimada debe ser hoy o futura', 'error');
      return;
    }

    try {
      const btnSubmit = form.querySelector('button[type="submit"]');
      const textoOriginal = btnSubmit.textContent;
      btnSubmit.textContent = 'Registrando...';
      btnSubmit.disabled = true;

      const resultado = await api.crearEnvio(datos);

      this.mostrarToast('¡Envío registrado correctamente! Código: ' + resultado.codigo_seguimiento, 'exito');
      form.reset();
      this.estado.productosEnEnvio = [];
      this.renderizarProductosEnEnvio();
      this.navegar('envios');
      this.cargarEnvios();

      btnSubmit.textContent = textoOriginal;
      btnSubmit.disabled = false;
    } catch (error) {
      this.mostrarToast(error.message || 'Error al registrar el envío', 'error');
      const btnSubmit = form.querySelector('button[type="submit"]');
      btnSubmit.disabled = false;
      btnSubmit.textContent = 'Registrar Envío';
    }
  },

  // ============ ENVÍOS ============
  async cargarEnvios() {
    this.els.enviosLoading.style.display = 'block';
    this.els.enviosTableBody.innerHTML = '';

    try {
      let envios = [];
      try {
        envios = await api.obtenerEnvios();
        if (!Array.isArray(envios)) envios = [];
      } catch (e) {
        envios = [];
      }

      // Filtrar por estado
      const filtroEstado = this.els.filtroEstado.value;
      const busqueda = this.els.buscarSeguimiento.value.toLowerCase();

      let filtrados = envios.filter(e => {
        const coincideEstado = !filtroEstado || e.estado === filtroEstado;
        const coincideBusqueda = !busqueda ||
          (e.codigo_seguimiento && e.codigo_seguimiento.toLowerCase().includes(busqueda)) ||
          (e.destinatario_nombre && e.destinatario_nombre.toLowerCase().includes(busqueda));
        return coincideEstado && coincideBusqueda;
      });

      this.estado.enviosFiltrados = filtrados;
      this.renderizarEnviosTable(filtrados);
    } catch (error) {
      this.mostrarToast(error.message || 'Error cargando envíos', 'error');
    } finally {
      this.els.enviosLoading.style.display = 'none';
    }
  },

  renderizarEnviosTable(envios) {
    const tbody = this.els.enviosTableBody;
    tbody.innerHTML = '';

    if (envios.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;color:var(--textoSuave);">No se encontraron envíos.</td></tr>`;
      return;
    }

    envios.forEach(envio => {
      const fila = document.createElement('tr');
      const nombreDest = `${envio.destinatario_nombre || '-'} ${envio.destinatario_apellido || '-'}`.trim();
      const fechaEst = envio.fecha_estimada_entrega || '-';
      fila.innerHTML = `
        <td><strong>${envio.codigo_seguimiento || '-'}</strong></td>
        <td>${envio.productos_count || envio.cantidad_productos || '1'} producto(s)</td>
        <td>${nombreDest}</td>
        <td><span class="estado-badge estado-${envio.estado.replace(/[^a-zA-Z]/g,'')}">${envio.estado}</span></td>
        <td>${fechaEst}</td>
        <td>
          <div style="display:flex;gap:4px;">
            <button class="btn btn-outline" style="padding:4px 8px;font-size:12px;" onclick="app.verDetalleEnvio(${envio.id})">Detalle</button>
            <button class="btn btn-outline" style="padding:4px 8px;font-size:12px;" onclick="app.cambiarEstadoEnvio(${envio.id}, '${envio.codigo_seguimiento}')">Estado</button>
          </div>
        </td>
      `;
      tbody.appendChild(fila);
    });
  },

  // ============ DETALLE Y SEGUIMIENTO ============
  async verDetalleEnvio(envioId) {
    try {
      const envio = this.estado.envios.find(e => e.id == envioId) ||
                    this.estado.enviosFiltrados.find(e => e.id == envioId);

      if (!envio) {
        this.mostrarToast('Envío no encontrado', 'error');
        return;
      }

      // Intentar obtener historial detallado por código
      let historial = [];
      try {
        const detalle = await api.obtenerEnvioPorCodigo(envio.codigo_seguimiento);
        if (detalle && detalle.historial) {
          historial = detalle.historial;
        }
      } catch (e) {
        // Si falla, usar historial vacío
      }

      this.mostrarDetalleEnvio(envio, historial);
    } catch (error) {
      this.mostrarToast(error.message || 'Error obteniendo detalle', 'error');
    }
  },

  mostrarDetalleEnvio(envio, historial = []) {
    const nombreDest = `${envio.destinatario_nombre || '-'} ${envio.destinatario_apellido || '-'}`.trim();
    const dir = `${envio.direccion_calle || '-'} ${envio.direccion_numero || '-'}`,
          ciudad = envio.direccion_ciudad || '-',
          provincia = envio.direccion_provincia || '-';

    const html = `
      <div class="envio-tarjeta">
        <h3>#${envio.id}</h3>
        <div class="estado-badge estado-${envio.estado.replace(/[^a-zA-Z]/g,'')}">${envio.estado}</div>
        <p><strong>Código de seguimiento:</strong> ${envio.codigo_seguimiento}</p>
        <p><strong>Destinatario:</strong> ${nombreDest}</p>
        <p><strong>DNI:</strong> ${envio.destinatario_dni || '-'}</p>
        <p><strong>Dirección:</strong> ${dir}, ${ciudad}, ${provincia}</p>
        <p><strong>Teléfono:</strong> ${envio.destinatario_telefono || '-'}</p>
        <p><strong>Email:</strong> ${envio.destinatario_email || '-'}</p>
        <p><strong>Fecha de creación:</strong> ${envio.fecha_creacion || '-'}</p>
        <p><strong>Fecha estimada de entrega:</strong> ${envio.fecha_estimada_entrega || '-'}</p>
        <p><strong>Estado actual:</strong> ${envio.estado}</p>
      </div>

      <h3 style="margin-top:24px;">Historial de Seguimiento</h3>
      <div class="historial-timeline">
        ${this.renderizarHistorial(historial)}
      </div>

      ${this.estado.usuario && (this.estado.usuario.rol === 'repartidor' || this.estado.usuario.rol === 'admin') ?
        `<div style="margin-top:24px;">
          <h3>Cambiar Estado</h3>
          <select id="nuevo-estado" style="padding:10px;border:1px solid var(--borde);border-radius:6px;width:100%;max-width:300px;">
            <option value="Pendiente">Pendiente</option>
            <option value="En preparación">En Preparación</option>
            <option value="Despachado">Despachado</option>
            <option value="En tránsito">En Tránsito</option>
            <option value="En distribución">En Distribución</option>
            <option value="Entregado">Entregado</option>
            <option value="Cancelado">Cancelado</option>
            <option value="Con inconvenientes">Con Inconvenientes</option>
          </select>
          <div style="margin-top:12px;">
            <button class="btn btn-primary" onclick="app.cambiarEstadoEnvio(${envio.id}, '${envio.codigo_seguimiento}', document.getElementById('nuevo-estado').value)">Actualizar Estado</button>
          </div>
        </div>` : ''
      }
    `;

    this.els.detalleEnvioContenido.innerHTML = html;
    this.mostrarVista('detalle-envio');
  },

  renderizarHistorial(historial) {
    if (!historial || historial.length === 0) {
      return `<p style="color:var(--textoSuave);text-align:center;">Sin historial de movimientos.</p>`;
    }

    return historial.map(h => `
      <div class="historial-item">
        <div class="historial-punto"></div>
        <div class="historial-contenido">
          <div class="historial-estado">${h.estado || 'Estado desconocido'}</div>
          <div class="historial-descripcion">${h.descripcion || 'Sin descripción'}</div>
          <div class="historial-fecha">${h.fecha || '-'}</div>
        </div>
      </div>
    `).join('');
  },

  limpiarSeguimiento() {
    this.els.seguimientoResultado.classList.add('hidden');
    this.els.seguimientoCodigo.value = '';
    this.els.historialTimeline.innerHTML = '';
  },

  async buscarSeguimiento() {
    const codigo = this.els.seguimientoCodigo.value.trim();
    if (!codigo) {
      this.mostrarToast('Ingrese un código de seguimiento', 'error');
      return;
    }

    try {
      const detalle = await api.obtenerEnvioPorCodigo(codigo);

      this.els.detCodigo.textContent = detalle.codigo_seguimiento;
      this.els.detEstado.textContent = detalle.estado;
      this.els.detEstado.className = `estado-badge estado-${detalle.estado.replace(/[^a-zA-Z]/g,'')}`;
      this.els.detDestinatario.textContent = `${detalle.destinatario_nombre || '-'} ${detalle.destinatario_apellido || '-'}`.trim();
      this.els.detDireccion.textContent = `${detalle.direccion_calle || '-'} ${detalle.direccion_numero || '-'}, ${detalle.direccion_ciudad || '-'}`;
      this.els.detFechaCreacion.textContent = detalle.fecha_creacion || '-';
      this.els.detFechaEstimada.textContent = detalle.fecha_estimada_entrega || '-';

      this.renderizarHistorialDetalle(detalle.historial || []);
      this.els.seguimientoResultado.classList.remove('hidden');
    } catch (error) {
      this.mostrarToast(error.message || 'Envío no encontrado', 'error');
    }
  },

  renderizarHistorialDetalle(historial) {
    this.els.historialTimeline.innerHTML = this.renderizarHistorial(historial);
  },

  // ============ CAMBIAR ESTADO ============
  async cambiarEstadoEnvio(envioId, codigoSeguimiento, nuevoEstado = null) {
    if (!nuevoEstado) {
      // Mostrar selector simple
      const estados = ['Pendiente', 'En preparación', 'Despachado', 'En tránsito', 'En distribución', 'Entregado', 'Cancelado', 'Con inconvenientes'];
      const seleccion = prompt(`Seleccione el nuevo estado para ${codigoSeguimiento}:\n${estados.join('\n')}`);
      if (!seleccion || !estados.includes(seleccion)) {
        if (seleccion) this.mostrarToast('Estado no válido', 'error');
        return;
      }
      nuevoEstado = seleccion;
    }

    const descripcion = prompt('Descripción del cambio (opcional):') || '';

    try {
      await api.actualizarEstadoEnvio(envioId, nuevoEstado, descripcion);
      this.mostrarToast(`Estado actualizado a: ${nuevoEstado}`, 'exito');
      this.cargarEnvios();
      this.cargarDashboard();
    } catch (error) {
      this.mostrarToast(error.message || 'Error al actualizar estado', 'error');
    }
  },

  // ============ UTILIDADES ============
  mostrarToast(mensaje, tipo = 'info') {
    const toast = this.els.toast;
    toast.textContent = mensaje;
    toast.className = 'toast';
    if (tipo === 'exito') toast.style.background = 'var(--verde)';
    if (tipo === 'error') toast.style.background = 'var(--rojo)';
    if (tipo === 'info') toast.style.background = 'var(--azul)';
    toast.classList.remove('hidden');

    setTimeout(() => {
      toast.classList.add('hidden');
    }, 4000);
  }

};

// Inicializar la aplicación cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
  app.init();
});
