// Every bound the server puts on what an untrusted conversation can ask of it.
export const LIMITS = Object.freeze({
    /** One workflow or journey document, as JSON text */
    document_bytes: 400_000,
    /** A portfolio export (journeys with their records and run journals), as JSON text */
    portfolio_bytes: 900_000,
    /** Nesting depth of any JSON value in the arguments */
    json_depth: 48,
    workflows: 12,
    journeys: 6,
    /** Business events played in one simulation */
    events: 100,
    /** Engine steps in one run */
    steps: 400,
    /** Tokens alive or finished in one run */
    tokens: 200,
    /** Journal events returned for one run */
    journal_events: 4000,
    /** Wall-clock time of one simulation, in milliseconds: checked between engine steps and between events */
    wall_ms: 8000,
    /**
     * Time one tool call may take, in milliseconds: past it the call is answered with an error.
     * JavaScript cannot stop code that never yields, so work that does not wait is bounded by the
     * input limits instead; measured, no tool takes more than a few hundred milliseconds of CPU at them.
     */
    tool_ms: 20_000,
    /** HTTP request body */
    http_body_bytes: 1_000_000,
    /** Problems reported by one validation */
    problems: 60,
    /** A brand (DESIGN.md text or brand.json), logos inline as data: URLs included */
    brand_bytes: 300_000,
    /** make_dossier: the journey view's options, and an evidence report */
    dossier_options_bytes: 100_000,
    evidence_bytes: 300_000,
});

/**
 * Rate limits in public mode, per client and per instance (src/rate-limit.js). An assistant in a
 * normal session never reaches them; AWA_MCP_RATE_* changes each one.
 */
export const RATE_DEFAULTS = Object.freeze({
    /** Requests a minute, and how many may come at once */
    per_minute: 60,
    burst: 20,
    /** Calls that run the simulator: about 100 to 300 ms of CPU each at the input limits, against 1 to 50 ms for the others */
    heavy_per_minute: 20,
    heavy_burst: 10,
    /** A client with an API key gets this many times the anonymous budget */
    key_factor: 10,
    /** One forwarding address (the one Cloud Run's front end saw) gets this many times the anonymous budget */
    peer_factor: 10,
    /** Proxies that append to X-Forwarded-For in front of the server: Cloud Run's front end */
    trusted_proxies: 1,
});
