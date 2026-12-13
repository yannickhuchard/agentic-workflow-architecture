import { Command } from 'commander';
import fs from 'fs/promises';
import path from 'path';
import { WorkflowEngine } from '../../runtime/workflow_engine';
import { PrismaExecutionLogger, ConsoleExecutionLogger } from '../../runtime/execution_logger';
import { parse_document } from '../../validator';
import { FileJournalStore } from '../../runtime/journal';
import { EmbeddedModelProvider, ModelProvider, OpenAIModelProvider, ollama_provider, tier_fallbacks } from '../../runtime/models';
import { FilePersistenceAdapter } from '../../runtime/persistence';
import { load_deployment } from '../deployment';
import { shared_telemetry_from_env } from '../../runtime/telemetry_export';
import { principal_named } from '../../runtime/authorization';

export const runCommand = new Command('run')
    .description('Run a workflow file')
    .argument('<file>', 'Path to the .awa.json file')
    .option('-v, --verbose', 'Enable verbose output')
    .option('-k, --key <key>', 'API key of the google provider (Gemini), instead of GEMINI_API_KEY. The other providers read their own variables: OPENAI_API_KEY, OLLAMA_BASE_URL')
    .option('--db', 'Log execution to database')
    .option('-s, --simulate', 'Run in simulation mode (no real API calls)')
    .option('-p, --providers <list>', 'Model providers in order of preference, comma separated: google, openai, ollama, embedded. Each capability tier falls back down the list')
    .option('--allow-commands [list]', 'Let tools run commands on this machine: all, or a comma-separated list of program names')
    .option('--deployment <file>', 'JSON file saying what the workflow may reach: tools.allow_commands, tools.allowed_hosts, tools.mcp_servers, tools.grpc, a2a; and who may do what: authorization')
    .option('--as <principal>', 'Start the run as this principal, by its id in the deployment\'s authorization.principals. Default: the host')
    .option('--outputs <file>', 'With --simulate: JSON file giving what each activity returns, by activity name')
    .option('-j, --journal <file>', 'Write the execution journal to this .jsonl file')
    .option('-c, --checkpoint-dir <dir>', 'Checkpoint the run state to this directory after every step')
    .option('-i, --input <json>', 'Initial data for the run, as a JSON object')
    .option('-w, --workflows <files...>', 'Workflow documents that call activities may run as child runs (spec 24); the workflow itself is always one')
    .action(async (file, options) => {
        try {
            const filePath = path.resolve(process.cwd(), file);
            const content = await fs.readFile(filePath, 'utf-8');
            const workflowRaw = JSON.parse(content);

            // Validate/Parse
            // We use parse_workflow which validates schema
            const workflow = parse_document(workflowRaw);

            if (!workflow) {
                console.error("Failed to parse workflow.");
                process.exit(1);
            }

            console.log(`Starting workflow: ${workflow.name} (${workflow.id})`);
            if (options.simulate) {
                console.log('🧪 Running in SIMULATION MODE. No real API calls will be made.');
            }

            const apiKey = options.key || process.env.GEMINI_API_KEY;

            // Initialize logger based on options
            const executionLogger = options.db
                ? new PrismaExecutionLogger()
                : new ConsoleExecutionLogger();

            // Model providers and the tier map that routes between them
            const names: string[] = options.providers ? String(options.providers).split(',').map((n: string) => n.trim()).filter(Boolean) : [];
            const providers: ModelProvider[] = [];
            for (const name of names) {
                if (name === 'google') {
                    if (!apiKey) throw new Error('Provider "google" needs GEMINI_API_KEY or --key');
                } else if (name === 'openai') {
                    if (!process.env.OPENAI_API_KEY) throw new Error('Provider "openai" needs OPENAI_API_KEY');
                    providers.push(new OpenAIModelProvider({ api_key: process.env.OPENAI_API_KEY }));
                } else if (name === 'ollama') {
                    providers.push(ollama_provider({ base_url: process.env.OLLAMA_BASE_URL }));
                } else if (name === 'embedded') {
                    providers.push(new EmbeddedModelProvider({ local_path: process.env.AWA_EMBEDDED_MODELS, default_model: process.env.AWA_EMBEDDED_MODEL }));
                } else {
                    throw new Error(`Unknown provider "${name}". Use google, openai, ollama or embedded`);
                }
            }

            const deployment = options.deployment ? load_deployment(path.resolve(process.cwd(), options.deployment)) : undefined;
            // OTEL_EXPORTER_OTLP_ENDPOINT and its family send the run's spans as it proceeds (spec 26.11)
            const telemetry = shared_telemetry_from_env();
            const engine = new WorkflowEngine(workflow, {
                ...(deployment?.a2a ? { a2a: deployment.a2a } : {}),
                // Who may do what, and who starts the run (spec 30)
                ...(deployment?.authorization ? { authorization: deployment.authorization } : {}),
                ...(options.as ? { principal: principal_named(deployment?.authorization, String(options.as)) } : {}),
                ...(deployment?.guardrails.length ? { guardrails: deployment.guardrails } : {}),
                telemetry,
                ...(names.length ? {
                    model_providers: providers,
                    default_model_provider: names[0],
                    model_tiers: tier_fallbacks(names),
                    default_ai_model_id: 'tier:balanced',
                } : {}),
                // A call activity runs one of these as a child run: the workflow itself, and those given (spec 24.1)
                subworkflows: {
                    workflows: [workflow, ...await Promise.all(((options.workflows as string[] | undefined) || [])
                        .map(async (f: string) => parse_document(JSON.parse(await fs.readFile(path.resolve(process.cwd(), f), 'utf-8')))))],
                },
                tools: {
                    ...(deployment?.tools || {}),
                    allow_commands: options.allowCommands === true ? true
                        : typeof options.allowCommands === 'string' ? options.allowCommands.split(',').map((c: string) => c.trim())
                            : deployment?.tools.allow_commands ?? false,
                },
                gemini_api_key: names.length && !names.includes('google') ? undefined : apiKey,
                simulate: options.simulate,
                simulated_outputs: options.outputs
                    ? JSON.parse(await fs.readFile(path.resolve(process.cwd(), options.outputs), 'utf-8'))
                    : undefined,
                execution_logger: executionLogger,
                journal: options.journal ? new FileJournalStore(path.resolve(process.cwd(), options.journal)) : undefined,
                checkpoint: options.checkpointDir ? new FilePersistenceAdapter(path.resolve(process.cwd(), options.checkpointDir)) : undefined,
                pricing_config: {
                    input_token_cost_per_1k: 0.0001, // Example rate
                    output_token_cost_per_1k: 0.0004, // Example rate
                    currency: 'USD'
                }
            });

            const execute = async () => {
                await engine.start(options.input ? JSON.parse(options.input) : {});
                console.log(`Workflow started (Run ID: ${engine.getRunId()})`);

                let steps = 0;
                while (engine.getStatus() === 'running') {
                    await engine.runStep();
                    steps++;
                    if (options.verbose) {
                        console.log(`Step ${steps} completed.`);
                        const tokens = engine.getTokens();
                        console.log(`Active tokens: ${tokens.filter(t => t.status === 'active').length}`);
                    }
                    // Prevent infinite loop if something goes wrong, or just wait? 
                    // For now, we rely on engine changing status.
                    // A small delay might be nice if we were polling async tasks, but runStep is async.
                    await new Promise(resolve => setTimeout(resolve, 100));
                }

                return engine.getStatus();
            };

            const status = await execute();
            await engine.getEvents();
            // Spans still queued leave before the command ends; this waits at most the export timeout
            await telemetry?.exporter?.flush?.();
            console.log(`Workflow finished with status: ${status}`);
            for (const child of engine.getSubworkflowRuns()) {
                console.log(`${'  '.repeat(child.depth)}Child run ${child.run_id} of ${child.workflow_name}: ${child.status}`);
            }
            if (options.journal) {
                console.log(`Journal written to ${options.journal}`);
            }

            if (status === 'failed') {
                for (const token of engine.getTokens().filter(t => t.status === 'failed')) {
                    console.error(`Failed: ${token.getData('_error')}`);
                }
                if (options.simulate && engine.getTokens().some(t => t.getData('_error_code') === 'NO_ROUTE' || t.getData('_error_code') === 'CONTRACT_VIOLATION')) {
                    console.error('Simulated activities return no business data unless you supply it. Use --outputs <file> to say what each activity returns.');
                }
                console.error("Workflow failed.");
                process.exit(1);
            }

        } catch (error: unknown) {
            const message = error instanceof Error ? error.message : String(error);
            const stack = error instanceof Error ? error.stack : undefined;
            console.error('Error running workflow:', message);
            if (options.verbose && stack) {
                console.error(stack);
            }
            process.exit(1);
        }
    });
