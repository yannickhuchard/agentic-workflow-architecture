// The reference adapters of the driverless ride example: one small HTTP server that stands in for every system
// the workflows call (INTEGRATION.md lists them), the vehicle's own interface included, with plausible,
// deterministic answers. It needs nothing beyond Node.
//
//   node examples/autonomous-ride/adapters/mock-server.mjs [--port 4570]
//
// The tools of the workflows point at http://localhost:4570. Port 0 picks a free port; the first line written
// to standard output says where the server listens. An operator replaces each route with its own system and
// changes the tool's URL (README.md, "Taking it into production").
//
// The adapters keep no state: what a lookup returns for a ride or a rider named in scenarios/*.json is that
// scenario's `world` (the route, the car the dispatch system assigns, what the driving system reports, the
// trip's record); anything else gets a default derived from the identifier, so the answers are the same every
// time for the same request.
//
// The operator, the city, its streets, the vehicles and the people are fictional. The fare figures are EXAMPLES
// of an operator's terms (FACTS.md), not any service's prices.

import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const here = path.dirname(fileURLToPath(import.meta.url));
export const DEFAULT_PORT = 4570;

/** The scenarios' worlds, by ride id, and the ride of each rider */
function load_worlds(directory = path.join(here, '../scenarios')) {
    const by_ride = new Map(), by_rider = new Map();
    for (const file of fs.readdirSync(directory).filter(f => /^[a-z]-.*\.json$/.test(f)).sort()) {
        const scenario = JSON.parse(fs.readFileSync(path.join(directory, file), 'utf-8'));
        const world = scenario.world || {};
        by_ride.set(scenario.request.ride_id, world);
        by_rider.set(scenario.request.rider_id, { ...world, rider_name: scenario.request.rider });
    }
    return { by_ride, by_rider };
}

/** The digits an identifier ends with: RIDE-26101, Q-26101 and TRP-26101 all give 26101 */
const number_of = id => (String(id ?? '').match(/(\d+)(?!.*\d)/) || [, '00000'])[1];
/** A small stable hash, for defaults */
const hash = text => [...String(text)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
const round1 = n => Math.round(n * 10) / 10;
const round2 = n => Math.round(n * 100) / 100;
const minutes_from_now = m => new Date(Date.now() + m * 60_000).toISOString().slice(0, 16) + 'Z';
const day = offset_days => new Date(Date.now() + offset_days * 86_400_000).toISOString().slice(0, 10);

/** The fare terms of Northlight in Port Calder: EXAMPLES, a term of this fictional operator (FACTS.md) */
export const TARIFF = { currency: 'EUR', base_eur: 3.2, per_km_eur: 1.35, per_min_eur: 0.3, minimum_eur: 6, no_show_fee_eur: 5 };
/** The upfront fare of a route: base, distance and time, at least the minimum, to the ten cents */
export const upfront_fare = (km, min) => round1(Math.max(TARIFF.minimum_eur, TARIFF.base_eur + TARIFF.per_km_eur * km + TARIFF.per_min_eur * min));
export const DEPOT = { address: 'Northlight depot, 2 Quayside Yard, Port Calder', opening_hours: '07:00 to 22:00' };

/**
 * The adapters as a function of a request, without a network: what make-runs.mjs and the tests call.
 * Returns { status, body }. Requests to routes that take a key must carry one (authorization or x-api-key).
 */
export function create_adapters(worlds = load_worlds()) {
    const world_of = id => worlds.by_ride.get(`RIDE-${number_of(id)}`) || {};
    const route_of = ride_id => {
        const route = world_of(ride_id).route || {};
        const h = hash(ride_id);
        return { distance_km: route.distance_km ?? round1(3 + (h % 90) / 10), duration_min: route.duration_min ?? 8 + (h % 15) };
    };
    const keyed = headers => !!(headers.authorization || headers['x-api-key']);
    const ok = body => ({ status: 200, body });
    const created = body => ({ status: 201, body });
    const problem = (status, message) => ({ status, body: { error: message } });

    const routes = [
        ['POST', /^\/pricing\/v1\/quotes$/, (_m, body) => {
            const route = route_of(body.ride_id);
            return created({ quote_id: `Q-${number_of(body.ride_id)}`, ride_id: body.ride_id, fare_eur: upfront_fare(route.distance_km, route.duration_min), currency: TARIFF.currency,
                distance_km: route.distance_km, duration_min: route.duration_min, valid_until: minutes_from_now(10), terms: 'Upfront fare: the price does not change with traffic or a detour.' });
        }],
        ['GET', /^\/riders\/v1\/riders\/([^/]+)$/, m => {
            const id = decodeURIComponent(m[1]);
            const known = worlds.by_rider.get(id);
            if (!known) return problem(404, `No rider ${id}`);
            return ok({ rider_id: id, account_status: 'active', payment_method_ok: true, card_last4: String(1000 + (hash(id) % 9000)), preferred_language: known.rider_name?.language || 'en',
                refunds_90d: known.rider?.refunds_90d ?? 0, rides_completed: known.rider?.rides_completed ?? 1 + (hash(id) % 40) });
        }],
        ['POST', /^\/dispatch\/v1\/assignments$/, (_m, body) => {
            const known = world_of(body.ride_id).assignment || {};
            const n = number_of(body.ride_id);
            return created({ assignment_id: `ASG-${n}`, ride_id: body.ride_id, vehicle_id: known.vehicle_id || `NL-AV-0${n.slice(-3)}`, plate: known.plate || `PC ${n.slice(-3)} NL`,
                colour: known.colour || 'white', eta_minutes: known.eta_minutes ?? 3 + (hash(body.ride_id) % 6),
                pickup_point: { ...(body.pickup || {}), ...(known.pickup_point || {}) }, vehicle_requirement: body.vehicle_requirement || 'standard', boarding_minutes: body.boarding_minutes ?? 5 });
        }],
        ['POST', /^\/dispatch\/v1\/assignments\/([^/]+)\/release$/, (m, body) => ok({ ride_id: decodeURIComponent(m[1]), released: true, reason: body.reason,
            no_show_fee_eur: /rider/i.test(body.reason || '') ? TARIFF.no_show_fee_eur : 0 })],
        ['POST', /^\/rider-app\/v1\/messages$/, (_m, body) => created({ message_id: `MSG-${number_of(body.ride_id)}-${(hash(`${body.template}|${body.channel}|${body.title || ''}`) % 9000) + 1000}`,
            channel: body.channel, status: 'delivered' })],
        ['POST', /^\/fleet-ops\/v1\/trips$/, (_m, body) => created({ trip_id: `TRP-${number_of(body.ride_id)}`, ride_id: body.ride_id, recorded: true })],
        ['GET', /^\/fleet-ops\/v1\/trips\/([^/]+)$/, m => {
            const ride_id = decodeURIComponent(m[1]);
            const world = world_of(ride_id);
            const route = route_of(ride_id);
            return ok({ ride_id, trip_id: `TRP-${number_of(ride_id)}`, fare_eur: upfront_fare(route.distance_km, route.duration_min), fare_basis: 'quote',
                planned_distance_km: route.distance_km, planned_duration_min: route.duration_min, added_minutes: 0, detour_cause: null, dropoff_short_m: 0,
                pickup_offset_m: 0, refunds_90d: world.rider?.refunds_90d ?? 0, end_reason: 'arrived', ...(world.trip_record || {}) });
        }],
        ['POST', /^\/pricing\/v1\/fares$/, (_m, body) => {
            const quote = body.fare_quote_eur || 0;
            const share = body.planned_distance_km ? Math.min(1, (body.distance_km || 0) / body.planned_distance_km) : 1;
            const fare = body.fare_basis === 'waived' ? 0 : body.fare_basis === 'to_dropoff' ? round1(Math.max(TARIFF.minimum_eur, quote * share)) : quote;
            return created({ ride_id: body.ride_id, fare_eur: fare, fare_basis: body.fare_basis, quote_eur: quote, currency: TARIFF.currency });
        }],
        ['POST', /^\/payments\/v1\/charges$/, (_m, body) => created({ charge_id: `CHG-${number_of(body.ride_id)}`, amount_eur: body.amount_eur, status: 'captured', currency: TARIFF.currency })],
        ['POST', /^\/rider-app\/v1\/receipts$/, (_m, body) => created({ receipt_id: `RCT-${number_of(body.ride_id)}`, fare_eur: body.fare_eur, fare_basis: body.fare_basis,
            url: `https://app.northlight.example/receipts/RCT-${number_of(body.ride_id)}`, sent_to: ['app', 'email'] })],
        ['POST', /^\/payments\/v1\/refund-quotes$/, (_m, body) => ok({ ride_id: body.ride_id, refund_eur: round2((body.fare_eur || 0) * (body.refund_percent || 0) / 100), currency: TARIFF.currency })],
        ['POST', /^\/payments\/v1\/refunds$/, (_m, body) => created({ refund_id: `RFD-${number_of(body.ride_id)}`, amount_eur: body.amount_eur, status: 'refunded', reaches_card: '3 to 5 working days' })],
        ['POST', /^\/lost-property\/v1\/items$/, (_m, body) => created({ item_id: `LP-${number_of(body.ride_id)}`, ride_id: body.ride_id, description: body.description, depot: DEPOT.address,
            opening_hours: DEPOT.opening_hours, keep_until: day(7) })],
        ['POST', /^\/lost-property\/v1\/couriers$/, (_m, body) => created({ courier_booking_id: `CR-${number_of(body.ride_id)}`, item_id: body.item_id, delivery_window: body.delivery_window || `${day(1)} 16:00 to 18:00` })],
    ];

    // The vehicle's own interface: missions and reports of the driving system (JSON-RPC)
    const rpc = {
        'vehicle.drive_to': p => {
            const world = world_of(p.ride_id);
            const route = route_of(p.ride_id);
            if (p.purpose === 'ride') {
                const report = world.ride || {};
                return { mission_id: `MSN-${number_of(p.ride_id)}-R`, vehicle_id: p.vehicle_id, driving_status: report.driving_status || 'arrived',
                    situation: report.situation || 'Arrived at the destination.', minutes_driven: report.minutes_driven ?? route.duration_min, distance_km: report.distance_km ?? route.distance_km };
            }
            if (p.purpose === 'depot') return { mission_id: `MSN-${number_of(p.ride_id)}-D`, vehicle_id: p.vehicle_id, at_depot: true, depot: DEPOT.address };
            return { mission_id: `MSN-${number_of(p.ride_id)}-P`, vehicle_id: p.vehicle_id, route_minutes: world.assignment?.eta_minutes ?? 3 + (hash(p.ride_id) % 6), status: 'driving' };
        },
        'vehicle.signal': p => ({ vehicle_id: p.vehicle_id, signal: p.signal, done: true }),
        'vehicle.start_trip': p => ({ vehicle_id: p.vehicle_id, doors_locked: true, seat_belts_fastened: true, started: true }),
        'vehicle.apply_guidance': p => {
            const route = route_of(p.ride_id);
            const report = world_of(p.ride_id).continue || {};
            return { vehicle_id: p.vehicle_id, guidance: p.guidance, accepted: true, driving_status: report.driving_status || 'arrived',
                minutes_driven: report.minutes_driven ?? route.duration_min, distance_km: report.distance_km ?? route.distance_km };
        },
        'vehicle.pull_over': p => {
            const route = route_of(p.ride_id);
            const known = world_of(p.ride_id).dropoff || {};
            return { vehicle_id: p.vehicle_id, stop: { ...(p.stop || {}), ...(known.stop || {}) }, doors_unlocked: true,
                distance_km: known.distance_km ?? route.distance_km, duration_min: known.duration_min ?? route.duration_min };
        },
        'vehicle.scan_cabin': p => {
            const known = world_of(p.ride_id).cabin || {};
            return { vehicle_id: p.vehicle_id, item_left_behind: known.item_left_behind === true, item_description: known.item_description || null, cabin_ok: known.cabin_ok !== false };
        },
    };

    /** One request: method, path with query, lower-case headers, parsed JSON body */
    return function handle(method, url, headers = {}, body = {}) {
        const { pathname } = new URL(url, 'http://adapters');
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
            return answer(match, body || {});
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
    const at = process.argv.indexOf('--port');
    const server = await start_adapters(at > 0 ? Number(process.argv[at + 1]) : DEFAULT_PORT);
    console.log(`AWA reference adapters listening on http://localhost:${server.address().port}`);
    const stop = () => server.close(() => process.exit(0));
    process.on('SIGINT', stop);
    process.on('SIGTERM', stop);
}
