// ===============================
// NUMERO DE COTIZACION
// ===============================
function obtenerNumeroCotizacion() {
  let n = parseInt(localStorage.getItem("contadorCotizaciones")) || 0;
  n++;
  localStorage.setItem("contadorCotizaciones", n);
  return String(n).padStart(5, "0");
}

// ===============================
// CALCULAR COTIZACION
// ===============================
function calcular() {
  const clienteNombre = document.getElementById("clienteNombre").value.trim();
  const clienteWhatsapp = document.getElementById("clienteWhatsapp").value.trim();
  const clienteEmail = document.getElementById("clienteEmail").value.trim();

  const prenda = document.getElementById("prenda").value;
  const estampado = document.getElementById("estampado").value;
  const diseno = document.getElementById("diseno").value;
  const tamano = document.getElementById("tamano").value;
  const color = document.getElementById("color").value;
  const talle = document.getElementById("talle").value;

  const cantidad = parseInt(document.getElementById("cantidad").value);
  const resultado = document.getElementById("resultado");

  if (!clienteNombre || !prenda || !estampado || !diseno || !tamano || !color || !talle || cantidad < 1) {
    resultado.innerText = "Completá todos los campos.";
    return;
  }

  // ===============================
  // CONFIGURACION
  // ===============================
  const MARGENES = {
    remera: 1.6,
    buzo: 1.7,
    musculosa: 1.6,
    gorras: 1.8
  };

  const PRECIOS_PRENDA = {
    remera: 8500,
    buzo: 22000,
    musculosa: 14000,
    gorras: 60000
  };

  const PRECIOS_ESTAMPADO = {
    dtf: 3000,
    sublimado: 2000
  };

  const COSTOS_INTERNOS = {
    bajadaPlancha: 2500,
    otrosGastos: 1500
  };

  // ===============================
  // CALCULO
  // ===============================
  let precioPrenda = PRECIOS_PRENDA[prenda];
  let costoEstampado = PRECIOS_ESTAMPADO[estampado];

  if (diseno === "espalda") costoEstampado *= 0.7;
  if (diseno === "doble") costoEstampado *= 1.7;

  const MULT_TAMANO = { chico: 1, mediano: 1.3, grande: 1.6 };
  costoEstampado *= MULT_TAMANO[tamano];

  const precioUnitario = (precioPrenda + costoEstampado) * (MARGENES[prenda] || 1.6);

  let descuento = 0;
  if (cantidad >= 50) descuento = 0.20;
  else if (cantidad >= 25) descuento = 0.15;
  else if (cantidad >= 10) descuento = 0.10;

  let total =
    (precioUnitario * cantidad +
      COSTOS_INTERNOS.bajadaPlancha +
      COSTOS_INTERNOS.otrosGastos) *
    (1 - descuento);

  const unitarioFinal = total / cantidad;

  // ===============================
  // GUARDAR COTIZACION
  // ===============================
  const numeroCotizacion = obtenerNumeroCotizacion();

  const cotizacion = {
    numero: numeroCotizacion,
    cliente: {
      nombre: clienteNombre,
      whatsapp: clienteWhatsapp,
      email: clienteEmail
    },
    prenda,
    estampado,
    diseno,
    tamano,
    color,
    talle,
    cantidad,
    total: total.toFixed(0),
    fecha: new Date().toLocaleString()
  };

  const historial = JSON.parse(localStorage.getItem("cotizaciones")) || [];
  historial.push(cotizacion);
  localStorage.setItem("cotizaciones", JSON.stringify(historial));

  // ===============================
  // RESULTADO
  // ===============================
  resultado.innerHTML = `
    <strong>Cotización N° ${numeroCotizacion}</strong><br>
    Cliente: ${clienteNombre}<br><br>
    <strong>Total:</strong> $${total.toFixed(0)}<br>
    <strong>Unitario:</strong> $${unitarioFinal.toFixed(0)} c/u<br><br>

    <button onclick="descargarPDF()">Descargar PDF</button>
    <button onclick="enviarWhatsApp()">Enviar WhatsApp</button>

    <br><br>
    <small>*Precio orientativo. No incluye envío.</small>
  `;
}

// ===============================
// DESCARGAR PDF
// ===============================
function descargarPDF() {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF("p", "mm", "a4");

  const historial = JSON.parse(localStorage.getItem("cotizaciones")) || [];
  if (historial.length === 0) {
    alert("No hay cotización para exportar");
    return;
  }

  const c = historial[historial.length - 1];

  // =========================
  // COLORES
  // =========================
  const NEGRO = [15, 15, 15];
  const VERDE = [107, 255, 79];
  const GRIS = [130, 130, 130];

  // =========================
  // HEADER
  // =========================
  doc.setFillColor(...NEGRO);
  doc.rect(0, 0, 210, 30, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.text("Big Bad Bug Clothes", 15, 20);

  // LOGO
  const logo = new Image();
  logo.src = "assets/logos/logo-isotipo.png";

  // =========================
  // CONTENIDO
  // =========================
  let y = 45;

  doc.setTextColor(0, 0, 0);
  doc.setFontSize(12);

  doc.text(`Cotización N° ${c.numero}`, 15, y); y += 8;
  doc.text(`Cliente: ${c.cliente.nombre}`, 15, y); y += 8;
  doc.text(`Fecha: ${c.fecha}`, 15, y); y += 12;

  doc.setFontSize(14);
  doc.text("DETALLE DEL PEDIDO", 15, y); y += 6;

  doc.setDrawColor(...GRIS);
  doc.line(15, y, 195, y); y += 10;

  doc.setFontSize(12);
  doc.text(`Producto: ${c.prenda}`, 15, y); y += 8;
  doc.text(`Estampado: ${c.estampado}`, 15, y); y += 8;
  doc.text(`Diseño: ${c.diseno}`, 15, y); y += 8;
  doc.text(`Tamaño: ${c.tamano}`, 15, y); y += 8;
  doc.text(`Color: ${c.color}`, 15, y); y += 8;
  doc.text(`Talle: ${c.talle}`, 15, y); y += 8;
  doc.text(`Cantidad: ${c.cantidad}`, 15, y); y += 12;

  // =========================
  // TOTAL DESTACADO
  // =========================
  doc.setFillColor(...VERDE);
  doc.rect(15, y, 180, 15, "F");

  doc.setTextColor(0, 0, 0);
  doc.setFontSize(16);
  doc.text(`TOTAL: $${c.total}`, 20, y + 10);

  // =========================
  // FOOTER
  // =========================
  doc.setFontSize(9);
  doc.setTextColor(...GRIS);
  doc.text(
    "Cotización orientativa. Sujeta a cambios según diseño, colores y stock.",
    15,
    285
  );

  // =========================
  // GUARDAR (con o sin logo)
  // =========================
  logo.onload = () => {
    doc.addImage(logo, "PNG", 160, 6, 30, 18);
    doc.save(`Cotizacion-${c.numero}.pdf`);
  };

  logo.onerror = () => {
    doc.save(`Cotizacion-${c.numero}.pdf`);
  };
}


// ===============================
// WHATSAPP
// ===============================
function enviarWhatsApp() {
  const historial = JSON.parse(localStorage.getItem("cotizaciones")) || [];
  if (historial.length === 0) {
    alert("No hay cotización para enviar");
    return;
  }

  const c = historial[historial.length - 1];

  const mensaje =
    `Hola!\n` +
    `Cotización N° ${c.numero}\n\n` +
    `Producto: ${c.prenda}\n` +
    `Estampado: ${c.estampado}\n` +
    `Diseño: ${c.diseno}\n` +
    `Tamaño: ${c.tamano}\n` +
    `Color: ${c.color}\n` +
    `Talle: ${c.talle}\n` +
    `Cantidad: ${c.cantidad}\n\n` +
    `Total estimado: $${c.total}\n\n` +
    `Big Bad Bug Clothes`;

  const telefono = "5493764625356";
  window.open(`https://wa.me/${telefono}?text=${encodeURIComponent(mensaje)}`, "_blank");
}
