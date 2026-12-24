---
name: start
description: Model the user's own customer journey or process with the AWA MCP server, step by step, from a description in their words to a map, valid documents and a simulation. Use when the user wants to model their own journey or process and has no AWA document yet.
disable-model-invocation: true
metadata:
  internal: true
---

# Model a journey with AWA, step by step

The user's words after the command, if any, describe the journey or the process.

1. Call `get_started` of the `awa` MCP server with `goal` `model`. Follow its steps in order and keep its `templates`, `ids` and `rules` for the steps below.
2. Ask the user only what you need, two or three questions at most, in their language: who the journey is for, what starts it, its stages, who works in each (customer, AI agents, people, systems), the decisions and waits, how it ends well or badly. Propose answers they can correct.
3. Call `show_map` with a map you write in the user's language. Let them correct it before going on.
4. Write the workflows and the journey from the templates: keep their shape, replace the names, add activities, decisions and stages, take every new id from `ids`. Declare as outputs the data that conditions and stages read.
5. Call `validate_document` on each workflow, then on the journey with its workflows. Fix every problem; read the remarks, which say what a simulation will need.
6. Call `show_workflow` on each workflow.
7. Call `simulate_journey` with three fictional subjects, one of them with a case of its own in `simulated_outputs_by_subject`, and `then_wait`. Script a `duration` for all work that takes time. Read the failures and the waits that ran out, fix, and simulate again.
8. Say that the results are simulated. Offer the next steps each answer gives: `show_dashboard`, `/awa:present`, `/awa:handover`, and `/awa:next` for what else there is (contracts, guardrails, costs, the company's colours) and to know when it is finished.
