/* Agrovet Eunápolis: único arquivo que o cliente precisa editar.
   WhatsApp, telefones, horário de funcionamento e links saem daqui.
   Atenção: o index.html repete esses links e números como reserva (lidos pelo Google
   e por quem está sem JavaScript). Ao mudar um deles, atualize o index.html também. */
window.AGROVET = {
  /* ---------- contato ---------- */
  whatsapp: '557332812237',                // (73) 3281-2237: o mesmo número do link da bio do Instagram (wa.link/kvtx3a)
  whatsappLabel: '(73) 3281-2237',
  telefone: '557332812237',                // fixo da loja, igual ao Google Maps e às artes do Instagram
  telefoneLabel: '(73) 3281-2237',
  instagram: 'https://www.instagram.com/agroveteunapolis/',
  mapsUrl: 'https://www.google.com/maps/place/Agrovet+Insumos+Agropecu%C3%A1rios/@-16.3673768,-39.5831228,17z',
  rotaUrl: 'https://www.google.com/maps/dir/?api=1&destination=-16.3673768,-39.5831228',

  /* ---------- horário (fuso America/Bahia, UTC-3) ---------- */
  /* 0 = domingo ... 6 = sábado; cada faixa = [abre, fecha] em horas decimais (Google Maps) */
  horario: {
    0: [],
    1: [[8, 18]],
    2: [[8, 18]],
    3: [[8, 18]],
    4: [[8, 18]],
    5: [[8, 18]],
    6: [[8, 12]]
  }
};
