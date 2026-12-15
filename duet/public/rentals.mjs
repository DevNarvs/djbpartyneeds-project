// Rental dates are wall-clock minutes in the Philippines. Neither the device
// time zone nor the server's time zone should change a quoted rental.
export function minute(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(value)) throw Error('Choose a date and time.');
  const ms = Date.parse(value + 'Z');
  if (!Number.isFinite(ms) || new Date(ms).toISOString().slice(0, 16) !== value) throw Error('Invalid date or time.');
  return ms / 60000;
}

function integer(value, min = 0) {
  if (!Number.isSafeInteger(value) || value < min) throw Error('Invalid quantity, duration or amount.');
  return value;
}

// Prices are integer centavos. Compare repeated blocks of each duration and
// the optional overnight window. Return the winning calculation for display.
export function bestRate(rates, start, end) {
  const from = minute(start), to = minute(end);
  if (to <= from) throw Error('End time must be after start time.');
  let best;
  for (const rate of rates) {
    let periods;
    if (rate.type === 'overnight') {
      const a = integer(rate.from), b = integer(rate.until);
      if (a >= 1440 || b >= 1440 || a <= b) throw Error('Check the overnight cutoffs.');
      if (Math.floor(to/1440) !== Math.floor(from/1440)+1 || from % 1440 < a || to % 1440 > b) continue;
      periods = 1;
    } else if (rate.type === 'block') {
      periods = Math.ceil((to-from)/integer(rate.minutes, 1));
    } else throw Error('Unknown rate type.');
    const amount = integer(periods * integer(rate.price));
    if (!best || amount < best.amount || (amount === best.amount && periods < best.periods))
      best = {rate: structuredClone(rate), periods, amount};
  }
  if (!best) throw Error('Add a duration rate for this rental.');
  return best;
}

export function quote({start, end, lines, delivery = 0, discount = 0, before = 0, after = 0}) {
  if (!lines.length) throw Error('Choose an item or bundle.');
  const stock = new Map();
  let total = integer(delivery);
  const priced = lines.map(({product, quantity}) => {
    const price = bestRate(product.rates, start, end);
    const subtotal = integer(price.amount * integer(quantity, 1));
    const parts = product.parts ?? [{id: product.id, quantity: 1}];
    if (!parts.length) throw Error('Empty bundle.');
    for (const part of parts) {
      const count = quantity * integer(part.quantity, 1);
      stock.set(part.id, integer((stock.get(part.id) || 0) + count));
    }
    total = integer(total + subtotal);
    return {product: structuredClone(product), quantity, ...price, subtotal};
  });
  if (integer(discount) > total) throw Error('Discount exceeds the charges.');
  return {start, end, before, after, delivery, discount, lines: priced, total: total - discount,
    stock: Object.fromEntries(stock), from: minute(start)-integer(before), to: minute(end)+integer(after)};
}

// During turnaround, units held for damage/loss are already excluded from capacity.
// Keep the original booking quantities intact for reporting and the signed agreement.
export function reservedUnits(job,id) {
  const units = job.stock[id] || 0;
  if (!units || !job.issues?.length) return units;
  return units - job.issues.reduce((n,x)=>n+(x.item===id?x.open+x.retired:0),0);
}

export const capacity = item => integer(item.quantity)-integer(item.repair ?? 0)-integer(item.held ?? 0);

// Half-open intervals. Test the peak simultaneous usage of each component,
// so two independent jobs at different times don't count twice.
export function shortages(proposed, items, bookings, now, editingId = null) {
  const results = [];
  for (const [id, requested] of Object.entries(proposed.stock)) {
    const item = items.find(i => i.id === id);
    if (!item) throw Error('Inventory item missing.');
    const events = [];
    for (const job of bookings) {
      if (editingId !== null && job.id === editingId) continue;
      const units = reservedUnits(job,id);
      if (!units || !['confirmed','out','returned'].includes(job.status)) continue;
      const end = job.status === 'out' && job.to <= now ? Infinity : job.to;
      const left = Math.max(proposed.from, job.from), right = Math.min(proposed.to, end);
      if (left < right) events.push([left,units], [right,-units]);
    }
    events.sort((a,b) => a[0] - b[0] || a[1] - b[1]);
    let peak = 0, used = 0;
    for (const [,delta] of events) peak = Math.max(peak, used += delta);
    const available = Math.max(0, capacity(item)-peak);
    if (requested > available) results.push({id, name:item.name, requested, available, short:requested-available});
  }
  return results;
}
