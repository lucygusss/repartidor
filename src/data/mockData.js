export const repartidor = {
  id: 1,
  nombre: "Carlos Mendoza",
  email: "carlos.mendoza@envio.com",
  telefono: "+54 9 11 2345-6789",
  vehiculo: "Moto Honda CG 150",
  zona: "Capital Federal",
  enviosCompletados: 142,
  rating: 4.9,
  foto: null,
};

export const pedidosIniciales = [
  {
    id: 101,
    codigoSeguimiento: "ENV-101-A",
    cliente: { nombre: "Lucía Gómez", apellido: "Pérez", telefono: "+54 9 11 3333-4444", email: "lucia.gp@email.com" },
    direccion: { calle: "Av. Corrientes", numero: 1234, piso: "3B", ciudad: "Buenos Aires", provincia: "CABA", codigoPostal: "1043", referencia: "Entre Paraná y Callao" },
    producto: "Auriculares Inalámbricos",
    cantidad: 1,
    estado: "pendiente",
    fecha: "07/11/2026 09:15",
  },
  {
    id: 102,
    codigoSeguimiento: "ENV-102-B",
    cliente: { nombre: "Martín", apellido: "Ruiz", telefono: "+54 9 11 5555-6666", email: "martin.ruiz@email.com" },
    direccion: { calle: "Santa Fe", numero: 2870, piso: null, ciudad: "Buenos Aires", provincia: "CABA", codigoPostal: "1087", referencia: "Frente al kiosco" },
    producto: "Smartwatch Sport",
    cantidad: 2,
    estado: "pendiente",
    fecha: "07/11/2026 10:02",
  },
  {
    id: 103,
    codigoSeguimiento: "ENV-103-C",
    cliente: { nombre: "Sofía", apellido: "Díaz", telefono: "+54 9 11 7777-8888", email: "sofia.diaz@email.com" },
    direccion: { calle: "Cabildo", numero: 4500, piso: "12A", ciudad: "Buenos Aires", provincia: "CABA", codigoPostal: "1428", referencia: null },
    producto: "Cargador USB-C",
    cantidad: 1,
    estado: "pendiente",
    fecha: "07/11/2026 11:30",
  },
];

export const pedidosCompletadosIniciales = [
  {
    id: 1001,
    codigoSeguimiento: "ENV-1001-X",
    cliente: { nombre: "Jorge", apellido: "López", telefono: "+54 9 11 1111-1111" },
    direccion: { calle: "Lavalle", numero: 900, ciudad: "Buenos Aires", codigoPostal: "1047" },
    producto: "Mate con bombilla",
    cantidad: 1,
    estado: "completado",
    fecha: "05/11/2026",
  },
  {
    id: 1002,
    codigoSeguimiento: "ENV-1002-Y",
    cliente: { nombre: "Valentina", apellido: "Silva", telefono: "+54 9 11 2222-2222" },
    direccion: { calle: "Bartolomé Mitre", numero: 150, ciudad: "Buenos Aires", codigoPostal: "1076" },
    producto: "Termo 1L",
    cantidad: 1,
    estado: "completado",
    fecha: "06/11/2026",
  },
];
