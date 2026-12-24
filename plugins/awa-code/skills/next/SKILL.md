---
name: next
description: Say what is done and what is left of a journey modelled with the AWA MCP server, propose what would serve the user next (outcome contracts, guardrails, deadlines, costs, the company's colours, a film, a dossier, pictures), and say when it is finished. Use when the user asks what else they can do, or says to continue without saying with what.
disable-model-invocation: true
metadata:
  internal: true
---

# What is left, and when it is finished

1. Call `get_started` with `goal` `next` and `done`: the keys of what this conversation has already made. The tool's schema lists the keys. The answer says what is left.
2. Tell the user in their language what they have, in one or two sentences.
3. If something is still needed for a complete journey, propose it first. Otherwise say that the journey is complete, and offer at most three of the choices left, in plain words, the most useful first.
4. For contracts, guardrails, deadlines, mood, costs or the company's colours, call `get_started` with `goal` `improve`: `additions` holds the JSON to copy for each. Ask for the user's own rates and brand; never make them up. Validate and simulate again after each change, and say what changed.
5. When the user wants nothing more, or nothing is left, say that it is finished, list what they have, and stop.
