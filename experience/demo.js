(() => {
  'use strict';
  const get = id => document.getElementById(id);
  const date = get('demo-date');
  const guests = get('demo-guests');
  const time = get('demo-time');
  const confirm = get('demo-confirm');
  const reset = get('demo-reset');
  const arrive = get('demo-arrive');
  const cancel = get('demo-cancel');
  const days = ['Hoy', 'Mañana', 'Pasado mañana'].map((relative, offset) => {
    const pieces = new Intl.DateTimeFormat('en-GB', { timeZone:'Europe/Madrid', year:'numeric', month:'numeric', day:'numeric' }).formatToParts(new Date());
    const part = key => Number(pieces.find(item => item.type === key).value);
    const value = new Date(Date.UTC(part('year'), part('month') - 1, part('day') + offset, 12));
    return { label: relative + ' · ' + new Intl.DateTimeFormat('es-ES', { timeZone:'Europe/Madrid', weekday:'short', day:'numeric', month:'short' }).format(value) };
  });
  const slots = [['19:30', '20:00', '21:00'], ['19:00', '20:00', '20:30', '21:30'], ['19:30', '20:30', '21:00']];
  let channel = 'Widget';
  let reservation = null;
  let sequence = 0;
  const refreshTimes = () => {
    const available = Number(guests.value) >= 5 ? slots[Number(date.value)].slice(0, 2) : slots[Number(date.value)];
    time.replaceChildren(...available.map(slot => new Option(slot, slot)));
  };
  date.replaceChildren(...days.map(({label}, index) => new Option(label, index)));
  guests.replaceChildren(...[1, 2, 3, 4, 5, 6].map(number => new Option(String(number), String(number), number === 2, number === 2)));
  get('demo-controls').hidden = false;
  refreshTimes();
  date.addEventListener('change', refreshTimes);
  guests.addEventListener('change', refreshTimes);
  document.querySelectorAll('[data-channel]').forEach(link => link.addEventListener('click', () => {
    channel = link.dataset.channel;
    get('demo-channel').textContent = 'Simulación · ' + channel;
  }));

  const render = () => {
    get('demo-row').hidden = !reservation;
    get('demo-ops').hidden = !reservation;
    get('demo-jump').hidden = !reservation;
    reset.hidden = !reservation;
    for (const element of [date, guests, time, confirm]) element.disabled = Boolean(reservation);
    if (!reservation) {
      get('demo-result').textContent = '';
      get('demo-ops-result').textContent = '';
      return;
    }
    const {day, size, hour, source, ref, status} = reservation;
    const details = day + ' · ' + hour + ' · ' + size + (size === '1' ? ' persona' : ' personas');
    get('demo-details').textContent = details;
    get('demo-ref').textContent = ref + ' · ' + source;
    get('demo-status').textContent = status;
    get('demo-result').textContent = status + ': ' + ref + ' · ' + details + '. No es una reserva real.';
    get('demo-ops-result').textContent = status === 'Confirmada' ? '' : ref + ': ' + status + ' en esta simulación.';
    arrive.hidden = status !== 'Confirmada';
    cancel.hidden = status !== 'Confirmada';
  };

  confirm.addEventListener('click', () => {
    if (reservation || !time.value) return;
    reservation = { day: days[Number(date.value)].label, size: guests.value, hour: time.value, source: channel, ref:'BRUMA-DEMO-' + String(++sequence).padStart(3, '0'), status:'Confirmada' };
    render();
    get('demo-jump').focus({preventScroll:true});
    document.dispatchEvent(new CustomEvent('cb:restaurant-demo-complete', { detail: channel }));
  });
  reset.addEventListener('click', () => { reservation = null; render(); date.focus(); });
  const setStatus = status => { if (reservation?.status !== 'Confirmada') return; reservation.status = status; render(); get('demo-status').tabIndex = -1; get('demo-status').focus({preventScroll:true}); };
  arrive.addEventListener('click', () => setStatus('Ha llegado'));
  cancel.addEventListener('click', () => setStatus('Cancelada'));
})();
