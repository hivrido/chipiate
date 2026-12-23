/**
 * Los sistemas de reservas y gestión que desarrollamos, por rubro. Es el
 * catálogo que despliega GROW DIGITAL en /diseno-web y el que ilustra la
 * tercera escena del celular. Nombre técnico (como se busca) y qué es.
 */
import type { TipoFondo } from "../ui/FondoFicha";

export type Icono = "cama" | "avion" | "plato" | "reloj" | "pulso" | "llave" | "capas" | "tarjeta" | "chat" | "etiqueta" | "enlace";
export type Rubro = {
  rubro: string;
  icono: Icono;
  /** Nombre, qué es y, si lo tiene, un ejemplo de chat: lo que pide la
      persona y lo que le contesta (las funciones de /agentes). */
  sistemas: [nombre: string, que: string, chat?: [pide: string, responde: string]][];
  /** «sistemas», «agentes», «funciones»: si falta, la de los textos. */
  unidad?: string;
  /** Dibujo animado de fondo (FondoFicha); sin él, el número grande. */
  fondo?: TipoFondo;
};

export const RUBROS: Rubro[] = [
  {
    rubro: "Hotelería y alojamiento",
    icono: "cama",
    sistemas: [
      ["PMS (Property Management System)", "Gestión hotelera integral."],
      ["CRS (Central Reservation System)", "Sistema centralizado de reservas."],
      ["Booking Engine", "Motor de reservas online."],
      ["Channel Manager", "Sincronización con Booking, Airbnb, Expedia, etc."],
      ["RMS (Revenue Management System)", "Optimización de tarifas y ocupación."],
      ["Housekeeping Management", "Gestión de limpieza y habitaciones."],
      ["Guest Management System", "Gestión de huéspedes."],
      ["Hotel ERP", "Administración integral del hotel."],
      ["Check-in / Check-out System", "Ingreso y salida de huéspedes."],
      ["Hostel Management System", "Gestión de hostels."],
      ["Vacation Rental Management", "Gestión de alquileres temporarios."],
      ["Resort Management System", "Gestión de complejos turísticos."],
    ],
  },
  {
    rubro: "Turismo y viajes",
    icono: "avion",
    sistemas: [
      ["TMS (Travel Management System)", "Gestión de viajes."],
      ["Tour Operator Software", "Gestión de operadores turísticos."],
      ["Travel Booking System", "Reservas de viajes."],
      ["Tour Booking Engine", "Reservas de excursiones."],
      ["Travel Agency Management", "Gestión de agencias de viajes."],
      ["DMC Software", "Gestión de destinos turísticos."],
      ["GDS (Global Distribution System)", "Distribución global de reservas."],
      ["Itinerary Management", "Gestión de itinerarios."],
      ["Flight Booking System", "Reservas aéreas."],
      ["Bus Booking System", "Reservas de micros."],
      ["Transfer Booking System", "Reservas de traslados."],
      ["Car Rental Management", "Alquiler de vehículos."],
      ["Cruise Booking System", "Reservas de cruceros."],
      ["Activity Booking System", "Reservas de actividades turísticas."],
    ],
  },
  {
    rubro: "Gastronomía y eventos",
    icono: "plato",
    sistemas: [
      ["Restaurant Reservation System", "Reservas de restaurantes."],
      ["Table Management System", "Gestión de mesas."],
      ["POS (Point of Sale)", "Punto de venta gastronómico."],
      ["Catering Management System", "Gestión de catering."],
      ["Event Management System", "Gestión de eventos."],
      ["Ticketing System", "Venta y control de entradas."],
      ["Venue Management System", "Gestión de salones y espacios."],
      ["Conference Management System", "Gestión de congresos."],
      ["Wedding Management Software", "Organización de bodas."],
    ],
  },
  {
    rubro: "Turnos, citas y servicios profesionales",
    icono: "reloj",
    sistemas: [
      ["Appointment Booking System", "Sistema de turnos."],
      ["Scheduling Software", "Programación de agendas."],
      ["Online Appointment System", "Turnos online."],
      ["Service Booking Platform", "Reservas de servicios."],
      ["Field Service Management (FSM)", "Gestión de técnicos y servicios en campo."],
      ["Work Order Management", "Gestión de órdenes de trabajo."],
      ["Dispatch Management System", "Asignación de servicios y personal."],
      ["Queue Management System", "Gestión de filas y atención."],
      ["Resource Scheduling", "Asignación de recursos y espacios."],
      ["Multi-location Booking System", "Reservas para múltiples sucursales."],
    ],
  },
  {
    rubro: "Salud, estética y bienestar",
    icono: "pulso",
    sistemas: [
      ["Clinic Management System", "Gestión de clínicas."],
      ["Medical Appointment System", "Turnos médicos."],
      ["Dental Practice Management", "Gestión odontológica."],
      ["Beauty Salon Management", "Gestión de peluquerías y salones."],
      ["Spa Management System", "Gestión de spas."],
      ["Fitness Club Management", "Gestión de gimnasios."],
      ["Wellness Booking System", "Reservas de bienestar."],
    ],
  },
  {
    rubro: "Alquileres y espacios",
    icono: "llave",
    sistemas: [
      ["Property Rental Management", "Gestión de propiedades."],
      ["Equipment Rental Software", "Alquiler de equipos."],
      ["Vehicle Fleet Rental", "Alquiler de flotas."],
      ["Coworking Management System", "Gestión de coworkings."],
      ["Meeting Room Booking", "Reservas de salas."],
      ["Sports Facility Booking", "Reservas de instalaciones deportivas."],
      ["Parking Management System", "Gestión de estacionamientos."],
    ],
  },
  {
    rubro: "Plataformas y sistemas avanzados",
    icono: "capas",
    sistemas: [
      ["Marketplace Booking Platform", "Marketplace de reservas."],
      ["Multi-vendor Booking System", "Reservas de múltiples proveedores."],
      ["SaaS Booking Platform", "Plataforma de reservas por suscripción."],
      ["White Label Booking System", "Sistema personalizable con marca propia."],
      ["Subscription Management System", "Gestión de suscripciones."],
      ["CRM Booking Integration", "CRM integrado con reservas."],
      ["AI Booking Assistant", "Asistente de reservas con inteligencia artificial."],
      ["Omnichannel Reservation System", "Reservas por web, WhatsApp, redes y teléfono."],
      ["Automated Scheduling Platform", "Programación y asignación automatizada."],
    ],
  },
  {
    rubro: "Pagos e integraciones de pago",
    icono: "tarjeta",
    sistemas: [
      ["Stripe Integration", "Cobros online, Checkout, Payment Links y Billing."],
      ["Mercado Pago Integration", "Checkout Pro, Checkout API, QR y link de pago."],
      ["PayPal & Wallets", "PayPal, Apple Pay y Google Pay en un solo paso."],
      ["Payment Gateway", "Pasarela de pagos propia con tarjetas de crédito y débito."],
      ["Payment Orchestration", "Varios procesadores con ruteo y reintento automático."],
      ["Recurring Billing", "Suscripciones, débito automático y cobros recurrentes."],
      ["Split Payments", "Pagos divididos para marketplaces y comisiones por venta."],
      ["Deposits & Prepayments", "Cobro de seña, prepago y garantía al reservar."],
      ["POS & QR Payments", "Cobro presencial con terminal, QR y transferencia."],
      ["Invoicing & Receipts", "Facturación electrónica y comprobantes automáticos."],
      ["Refunds & Disputes", "Devoluciones, contracargos y conciliación bancaria."],
      ["Multi-currency Payments", "Cobros internacionales en varias monedas."],
      ["Payment Webhooks & APIs", "Confirmaciones en tiempo real conectadas a tu sistema."],
      ["Fraud Prevention", "3D Secure, antifraude y cumplimiento PCI DSS."],
    ],
  },
];
