// The reference adapters of the omnichannel retail example: one small HTTP server that stands in for every
// system the workflows call (INTEGRATION.md lists them), with plausible, deterministic answers. It needs
// nothing beyond Node and keeps no state: the same request gets the same answer.
//
//   node examples/retail-omnichannel/adapters/mock-server.mjs [--port 4570]
//
// The tools of the workflows point at http://localhost:4570. Port 0 picks a free port; the first line
// written to standard output says where the server listens. A retailer replaces each route with its own
// system and changes the tool's URL (README.md, "Taking it into production").
//
// What an order, a fraud screening, an allocation, a shipment, a review or a photo returns for an order
// named in scenarios/*.json is that scenario's `order` and `world`; anything else gets a default derived from
// the identifier. The products, their prices and their dietary attributes are the catalogue below: fictional.

import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const here = path.dirname(fileURLToPath(import.meta.url));
export const DEFAULT_PORT = 4570;

// The catalogue: fictional products, prices in EUR. `dietary` lists what a product is; `replaces` the products it can stand in for.
export const CATALOGUE = {
    'TS-OAT-1L-NB': { name: 'Northbank oat drink 1 L', price: 1.89, dietary: ['vegan', 'lactose_free'], category: 'grocery' },
    'TS-OAT-1L-TS': { name: 'Tessaly oat drink 1 L', price: 1.79, dietary: ['vegan', 'lactose_free'], category: 'grocery', replaces: ['TS-OAT-1L-NB'] },
    'TS-OAT-1L-BR': { name: 'Brindle barista oat drink 1 L', price: 2.29, dietary: ['vegan', 'lactose_free'], category: 'grocery', replaces: ['TS-OAT-1L-NB'] },
    'TS-COF-BEANS-1KG': { name: 'Tessaly espresso beans 1 kg', price: 14.9, dietary: ['vegan'], category: 'grocery' },
    'TS-TOWEL-6': { name: 'Kitchen towels, 6 rolls', price: 4.49, dietary: [], category: 'household' },
    'TS-BATHMAT-GRY': { name: 'Cotton bath mat, grey', price: 12.99, dietary: [], category: 'home' },
    'TS-YOG-LF-500': { name: 'Lactose-free natural yoghurt 500 g', price: 2.49, dietary: ['vegetarian', 'lactose_free'], category: 'grocery' },
    'TS-YOG-NAT-500': { name: 'Natural yoghurt 500 g', price: 1.79, dietary: ['vegetarian'], category: 'grocery', replaces: ['TS-YOG-LF-500'] },
    'TS-YOG-LFG-450': { name: 'Lactose-free Greek-style yoghurt 450 g', price: 2.39, dietary: ['vegetarian', 'lactose_free'], category: 'grocery', replaces: ['TS-YOG-LF-500'] },
    'TS-BREAD-RYE': { name: 'Rye sourdough loaf', price: 3.2, dietary: ['vegan'], category: 'grocery' },
    'TS-KETTLE-17': { name: 'Stainless steel kettle 1.7 L', price: 39.99, dietary: [], category: 'home' },
    'TS-FRAME-A4': { name: 'Oak picture frame A4', price: 14.5, dietary: [], category: 'home' },
    'TS-CANDLE-FIG': { name: 'Three-wick candle, fig', price: 18, dietary: [], category: 'home' },
    'TS-HEADPH-ANC': { name: 'Over-ear noise-cancelling headphones', price: 249, dietary: [], category: 'electronics' },
    'TS-LAMP-ARC': { name: 'Arc table lamp, brass', price: 89, dietary: [], category: 'home' },
    'TS-BULB-E27-2': { name: 'LED bulbs E27, pack of 2', price: 6.5, dietary: [], category: 'home' },
    'TS-BLEND-900': { name: 'Pro blender 900 W', price: 129, dietary: [], category: 'home' },
    'TS-CONSOLE-1TB': { name: 'Game console, 1 TB', price: 499, dietary: [], category: 'electronics' },
    'TS-SERUM-30': { name: 'Hyaluronic serum 30 ml', price: 24, dietary: [], category: 'beauty' },
    'TS-EARBUDS': { name: 'Wireless earbuds', price: 59, dietary: [], category: 'electronics' },
    'TS-GIFTCARD-20': { name: 'Tessaly gift card 20 EUR', price: 20, dietary: [], category: 'gift_card' },
    'TS-TEA-GREEN': { name: 'Green tea, 100 bags', price: 6.2, dietary: ['vegan'], category: 'grocery' },
    'TS-HONEY-500': { name: 'Acacia honey 500 g', price: 7.4, dietary: ['vegetarian'], category: 'grocery' },
    'TS-SCARF-MER': { name: 'Merino scarf, slate', price: 30.6, dietary: [], category: 'fashion' },
};
// Home delivery is free from 50 EUR. AN EXAMPLE.
const DELIVERY_FEE = 4.9, FREE_DELIVERY_FROM = 50;
// A loyalty voucher's conditions. AN EXAMPLE.
const VOUCHERS = { 'LOY-10-60': { value_eur: 10, minimum_eur: 60, excluded_categories: ['gift_card'], valid_until: '2026-12-31' } };

/** The scenarios' orders and worlds, by order id */
function load_worlds(directory = path.join(here, '../scenarios')) {
    const by_order = new Map();
    for (const file of fs.readdirSync(directory).filter(f => /^[a-z]-.*\.json$/.test(f)).sort()) {
        const scenario = JSON.parse(fs.readFileSync(path.join(directory, file), 'utf-8'));
        by_order.set(scenario.order.order_id, { order: scenario.order, world: scenario.world || {} });
    }
    return by_order;
}

/** The digits an identifier ends with: ORD-61002, RET-61002 and SHP-61002 all give 61002 */
const number_of = id => (String(id ?? '').match(/(\d+)(?!.*\d)/) || [, '00000'])[1];
/** A small stable hash, for defaults */
const hash = text => [...String(text)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
const round2 = n => Math.round(n * 100) / 100;
const day = offset_days => new Date(Date.now() + offset_days * 86_400_000).toISOString().slice(0, 10);
const at = offset_ms => new Date(Date.now() + offset_ms).toISOString();

/** The lines of an order with their names and prices from the catalogue, and its total */
function priced(order, changes = []) {
    const by_line = new Map(changes.map(c => [c.line_id, c]));
    const lines = [];
    for (const line of order?.lines || []) {
        const change = by_line.get(line.line_id);
        if (change?.action === 'remove') continue;
        const sku = change?.action === 'substitute' ? change.substitute_sku : line.sku;
        const product = CATALOGUE[sku] || { name: sku, price: 0 };
        // A substitute is never charged more than the product ordered
        const unit = change?.action === 'substitute' ? Math.min(product.price, CATALOGUE[line.sku]?.price ?? product.price) : product.price;
        lines.push({ line_id: line.line_id, sku, name: product.name, quantity: line.quantity, unit_price_eur: unit, category: product.category });
    }
    const goods = round2(lines.reduce((s, l) => s + l.unit_price_eur * l.quantity, 0));
    const fee = order?.delivery_method === 'home_delivery' && goods < FREE_DELIVERY_FROM ? DELIVERY_FEE : 0;
    return { lines, goods_eur: goods, delivery_fee_eur: fee, order_total_eur: round2(goods + fee) };
}

/**
 * The adapters as a function of a request, without a network: what make-runs.mjs calls.
 * Returns { status, body }. Requests to routes that take a key must carry one (authorization or x-api-key).
 */
export function create_adapters(worlds = load_worlds()) {
    const known = order_id => worlds.get(order_id) || { order: undefined, world: {} };
    const keyed = headers => !!(headers.authorization || headers['x-api-key']);
    const ok = body => ({ status: 200, body });
    const created = body => ({ status: 201, body });
    const problem = (status, message) => ({ status, body: { error: message } });

    const routes = [
        // Order management
        ['POST', /^\/oms\/v1\/orders$/, (_m, body) => {
            const { order, world } = known(body.order_id);
            const price = priced(order || body);
            return created({ order_id: body.order_id, order_number: `T-${number_of(body.order_id)}`, status: 'registered', customer_id: body.customer?.customer_id,
                first_order: world.first_order ?? false, account_age_days: world.account_age_days ?? 400, ...price });
        }],
        ['GET', /^\/oms\/v1\/orders\/([^/]+)$/, m => {
            const id = decodeURIComponent(m[1]);
            const { order, world } = known(id);
            if (!order) return problem(404, `No order ${id}`);
            return ok({ order_id: id, order_number: `T-${number_of(id)}`, customer_id: order.customer.customer_id, channel: order.channel, delivery_method: order.delivery_method,
                ...priced(order, world.changes || []), ...(world.record || {}) });
        }],
        ['POST', /^\/oms\/v1\/orders\/([^/]+)\/lines$/, (m, body) => {
            const id = decodeURIComponent(m[1]);
            const changes = body.changes || [];
            return ok({ order_id: id, ...priced(known(id).order, changes),
                substitutes_accepted: changes.filter(c => c.action === 'substitute').length, lines_removed: changes.filter(c => c.action === 'remove').length });
        }],
        ['POST', /^\/oms\/v1\/orders\/([^/]+)\/confirmation$/, (m, body) => {
            const id = decodeURIComponent(m[1]);
            const order = known(id).order;
            // Click-and-collect from a store: ready within two hours; home delivery: the next day but one
            const promised_by = order?.delivery_method === 'click_and_collect' ? at(2 * 3_600_000) : day(2);
            return ok({ order_id: id, confirmation_id: `CNF-${number_of(id)}`, status: 'confirmed', fulfilment_source: body.fulfilment_source, promised_by });
        }],
        ['POST', /^\/oms\/v1\/orders\/([^/]+)\/cancellation$/, (m, body) => ok({ order_id: decodeURIComponent(m[1]), status: 'cancelled', reason: body.reason })],
        ['POST', /^\/oms\/v1\/returns$/, (_m, body) => created({ return_id: `RET-${number_of(body.order_id)}`, order_id: body.order_id, status: 'open', lines: body.lines })],
        ['POST', /^\/oms\/v1\/orders\/([^/]+)\/reshipments$/, m => {
            const id = decodeURIComponent(m[1]);
            return created({ reshipment_id: `RSH-${number_of(id)}`, shipment_id: `SHP-${number_of(id)}-2`, order_id: id, expected_delivery: day(2), cost_borne_by: 'retailer' });
        }],
        // Fraud screening
        ['POST', /^\/fraud\/v1\/screenings$/, (_m, body) => {
            const fraud = known(body.order_id).world.fraud;
            const h = hash(body.order_id);
            return ok({ screening_id: `FRS-${number_of(body.order_id)}`, ...(fraud || { fraud_score: round2((h % 15) / 100), signals: [], address_mismatch: false }) });
        }],
        ['GET', /^\/fraud\/v1\/customers\/([^/]+)\/history$/, m => {
            const id = decodeURIComponent(m[1]);
            const entry = [...worlds.values()].find(w => w.order.customer.customer_id === id);
            return ok({ customer_id: id, ...(entry?.world.history || { account_age_days: 400, orders: 12, chargebacks: 0, delivery_addresses: 1 }) });
        }],
        // Stock
        ['POST', /^\/inventory\/v1\/allocations$/, (_m, body) => {
            const { order, world } = known(body.order_id);
            const allocation = world.allocation || {};
            const source = allocation.fulfilment_source || (body.delivery_method === 'click_and_collect' ? 'store' : 'warehouse');
            const short_ids = allocation.short || [];
            const short_lines = priced(order || body).lines.filter(l => short_ids.includes(l.line_id));
            return ok({ allocation_id: `ALC-${number_of(body.order_id)}`, fulfilment_source: source, store_id: source === 'store' ? (body.store_id || 'ST-RIVERSIDE') : null,
                location: source === 'store' ? (body.store_id || 'ST-RIVERSIDE') : 'WH-EASTGATE', short_lines, short_count: short_lines.length });
        }],
        ['POST', /^\/inventory\/v1\/returns-to-stock$/, (_m, body) => ok({ order_id: body.order_id, location: body.location || 'WH-EASTGATE', status: 'back_on_sale' })],
        // Catalogue
        ['GET', /^\/catalogue\/v1\/substitutes\/([^/]+)$/, (m, _b, query) => {
            const sku = decodeURIComponent(m[1]);
            let dietary = [];
            try { dietary = JSON.parse(query.get('dietary') || '[]'); } catch { dietary = []; }
            const candidates = Object.entries(CATALOGUE).filter(([, p]) => (p.replaces || []).includes(sku))
                .map(([id, p]) => ({ sku: id, name: p.name, unit_price_eur: p.price, dietary: p.dietary, meets_dietary_needs: dietary.every(d => p.dietary.includes(d)),
                    price_difference_eur: round2(p.price - (CATALOGUE[sku]?.price ?? p.price)), in_stock: true }));
            return ok({ sku, name: CATALOGUE[sku]?.name, candidates });
        }],
        ['GET', /^\/catalogue\/v1\/products\/([^/]+)\/reviews$/, m => {
            const sku = decodeURIComponent(m[1]);
            const written = [...worlds.values()].map(w => w.world.reviews?.[sku]).find(Boolean);
            const reviews = written || [{ rating: 4, text: `Does what it says. ${CATALOGUE[sku]?.name || sku} is good value.` }];
            return ok({ sku, average_rating: round2(reviews.reduce((s, r) => s + r.rating, 0) / reviews.length), reviews });
        }],
        // Carrier
        ['POST', /^\/carrier\/v1\/shipments$/, (_m, body) => created({ shipment_id: `SHP-${number_of(body.order_id)}`, order_id: body.order_id, service: body.service || 'next_day',
            tracking_url: `https://track.larkline.example/SHP-${number_of(body.order_id)}`, expected_delivery: day(2) })],
        ['GET', /^\/carrier\/v1\/shipments\/([^/]+)$/, m => {
            const id = decodeURIComponent(m[1]);
            // A return travels under its label's id (LBL-...), a delivery under its shipment's (SHP-...)
            const entry = [...worlds.values()].find(w => [`SHP-${number_of(w.order.order_id)}`, `LBL-${number_of(w.order.order_id)}`].includes(id));
            const tracking = id.startsWith('LBL-') ? entry?.world.return_tracking : entry?.world.tracking;
            return ok({ shipment_id: id, ...(tracking || { status: 'in_transit', last_event: 'At the sorting centre', expected_delivery: day(1) }) });
        }],
        ['POST', /^\/carrier\/v1\/return-labels$/, (_m, body) => created({ label_id: `LBL-${number_of(body.order_id)}`, return_id: body.return_id, drop_off_by: day(14),
            label_url: `https://labels.larkline.example/LBL-${number_of(body.order_id)}.pdf` })],
        ['POST', /^\/carrier\/v1\/claims$/, (_m, body) => created({ carrier_claim_id: `CLM-${number_of(body.shipment_id)}`, shipment_id: body.shipment_id, status: 'open' })],
        // Customer messaging
        ['POST', /^\/messaging\/v1\/messages$/, (_m, body) => created({
            message_id: `MSG-${number_of(body.order_id)}-${(hash(`${body.template}|${body.channel}`) % 9000) + 1000}`, channel: body.channel, status: 'queued',
            ...(body.template === 'ready_for_collection' ? { collection_code: String(1000 + (hash(body.order_id) % 9000)) } : {}),
        })],
        // Loyalty programme
        ['POST', /^\/loyalty\/v1\/vouchers\/([^/]+)\/eligibility$/, (m, body) => {
            const code = decodeURIComponent(m[1]);
            const voucher = VOUCHERS[code];
            if (!voucher) return problem(404, `No voucher ${code}`);
            const { lines } = priced(known(body.order_id).order);
            const excluded = lines.filter(l => voucher.excluded_categories.includes(l.category));
            const eligible = round2(lines.filter(l => !excluded.includes(l)).reduce((s, l) => s + l.unit_price_eur * l.quantity, 0));
            return ok({ voucher_code: code, value_eur: voucher.value_eur, minimum_eur: voucher.minimum_eur, valid_until: voucher.valid_until,
                eligible_amount_eur: eligible, excluded_lines: excluded.map(l => l.name), eligible: eligible >= voucher.minimum_eur,
                reason: eligible >= voucher.minimum_eur ? 'applies' : `the basket without ${excluded.map(l => l.name).join(', ') || 'excluded items'} is ${eligible} EUR, under the ${voucher.minimum_eur} EUR minimum` });
        }],
        ['POST', /^\/loyalty\/v1\/vouchers$/, (_m, body) => created({ voucher_code: `GW-${number_of(body.customer_id)}-${Math.round(body.amount_eur)}`, amount_eur: body.amount_eur,
            valid_until: day(body.valid_days || 60), reason: body.reason })],
        // Photo damage assessment
        ['POST', /^\/vision\/v1\/damage-assessments$/, (_m, body) => {
            const photos = body.photos || [];
            const entry = [...worlds.values()].find(w => photos.some(p => (w.world.photos || {})[p]));
            const found = entry ? photos.map(p => entry.world.photos[p]).filter(Boolean) : [];
            return ok({ assessment_id: `DMG-${number_of(photos[0] || '0')}`, photos: photos.length, damage_found: found.some(f => f.damage), findings: found,
                packaging_damaged: found.some(f => f.packaging_damaged) });
        }],
        // Customer service desk
        ['POST', /^\/crm\/v1\/cases$/, (_m, body) => created({ case_id: `CASE-${number_of(body.order_id)}`, order_id: body.order_id, channel: body.channel,
            contacts_about_order: known(body.order_id).world.contacts_about_order ?? 1 })],
        ['POST', /^\/crm\/v1\/cases\/([^/]+)\/replies$/, m => created({ reply_id: `RPL-${number_of(decodeURIComponent(m[1]))}`, status: 'sent' })],
        ['POST', /^\/crm\/v1\/cases\/([^/]+)\/closure$/, (m, body) => ok({ case_id: decodeURIComponent(m[1]), status: 'closed', resolution: body.resolution })],
    ];

    const rpc = {
        'payments.authorise': p => {
            const payment = known(p.order_id).world.payment || {};
            const status = payment.status || 'authorised';
            return { authorisation_id: `AUTH-${number_of(p.order_id)}`, status, amount_eur: p.amount_eur, card_country: payment.card_country || 'EU',
                ...(status === 'challenge_required' ? { challenge: '3-D Secure: confirm in the bank app' } : {}) };
        },
        'payments.void': p => ({ authorisation_id: p.authorisation_id, status: 'voided' }),
        'payments.capture': p => ({ capture_id: `CAP-${number_of(p.authorisation_id)}`, authorisation_id: p.authorisation_id, amount_eur: p.amount_eur, status: 'captured' }),
        'payments.refund': p => ({ refund_id: `RFD-${number_of(p.order_id)}-${Math.round(p.amount_eur * 100) % 10000}`, order_id: p.order_id, amount_eur: p.amount_eur, status: 'refunded',
            expected_on_statement_within_days: 5 }),
        'wms.pick': p => ({ pick_id: `PCK-${number_of(p.order_id)}`, picked_count: (p.lines || []).reduce((s, l) => s + (l.quantity || 1), 0), parcels: 1, packed: true }),
    };

    /** One request: method, path with query, lower-case headers, parsed JSON body */
    return function handle(method, url, headers = {}, body = {}) {
        const { pathname, searchParams } = new URL(url, 'http://adapters');
        if (method === 'GET' && pathname === '/health') return ok({ status: 'ok' });
        if (method === 'POST' && /\/rpc$/.test(pathname)) {
            const call = rpc[body?.method];
            if (!call) return ok({ jsonrpc: '2.0', id: body?.id ?? null, error: { code: -32601, message: `Method not found: ${body?.method}` } });
            return ok({ jsonrpc: '2.0', id: body.id ?? null, result: call(body.params || {}) });
        }
        for (const [verb, pattern, answer] of routes) {
            const match = pathname.match(pattern);
            if (!match || verb !== method) continue;
            if (!keyed(headers)) return problem(401, 'This adapter expects an authorization or x-api-key header');
            return answer(match, body || {}, searchParams);
        }
        return problem(404, `No route ${method} ${pathname}`);
    };
}

/** Start the adapters on a port (0: any free port). Resolves to the http.Server once it listens. */
export function start_adapters(port = DEFAULT_PORT, host = '127.0.0.1') {
    const handle = create_adapters();
    const server = http.createServer((req, res) => {
        let text = '';
        req.on('data', chunk => { text += chunk; });
        req.on('end', () => {
            let body = {};
            try { body = text ? JSON.parse(text) : {}; } catch { body = {}; }
            const answer = handle(req.method, req.url, req.headers, body);
            res.writeHead(answer.status, { 'content-type': 'application/json' });
            res.end(JSON.stringify(answer.body));
        });
    });
    return new Promise((resolve, reject) => {
        server.once('error', reject);
        server.listen(port, host, () => resolve(server));
    });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const at_port = process.argv.indexOf('--port');
    const server = await start_adapters(at_port > 0 ? Number(process.argv[at_port + 1]) : DEFAULT_PORT);
    console.log(`AWA reference adapters listening on http://localhost:${server.address().port}`);
    const stop = () => server.close(() => process.exit(0));
    process.on('SIGINT', stop);
    process.on('SIGTERM', stop);
}
