"""
Work that does not end (specification 13.1 and 19.11): one operation of a host, and one run, are
bounded, and a journey stopped by a bound is stalled with a reason a person can act on. The same
cases as sdk/typescript/tests/journey_bounds.test.ts.
"""
import time
import tracemalloc
from uuid import uuid4

from awa.runtime.business_event import business_event
from awa.runtime.runtime_host import DEFAULT_RUNS_PER_OPERATION, AwaRuntime, cycle_of
from awa.runtime.workflow_engine import WorkflowEngine
from awa.types import Workflow


class Counting:
    """Returns what is scripted for each activity, by name, and counts the calls"""

    def __init__(self, outputs):
        self.outputs, self.calls = outputs, []

    def execute(self, activity, token):
        self.calls.append(activity.name)
        return dict(self.outputs.get(activity.name) or {})


def actors(outputs):
    actor = Counting(outputs)
    return actor, {kind: actor for kind in ("application", "ai_agent", "human", "robot")}


# Runs here are many and short: the execution log's database would cost a commit each
QUIET = {"log_execution": False}


def act(name):
    return {"id": str(uuid4()), "name": name, "role_id": str(uuid4()), "actor_type": "application"}


def edge(source, target):
    return {"id": str(uuid4()), "source_id": source["id"], "target_id": target["id"]}


def workflow(name, activities, edges=(), events=()):
    return {"id": str(uuid4()), "name": name, "version": "1.0.0", "activities": list(activities), "edges": list(edges), "events": list(events)}


def rework_journey():
    """Challenged -> Building -> Challenged while rework is needed, Done otherwise"""
    challenge, build = workflow("Challenge", [act("Challenge")]), workflow("Build", [act("Build")])
    journey = {
        "id": str(uuid4()), "name": "Project", "version": "1.0.0", "subject": {"name": "project", "key": "project_id"},
        "stages": [
            {"id": "challenged", "name": "Challenged", "on_enter": {"start_workflow": challenge["id"]}, "workflows": [challenge["id"]],
             "complete_when": "challenged == true", "owner": "Architecture board",
             "transitions": [{"to": "building", "condition": "rework_needed == true"}, {"to": "done", "is_default": True}]},
            {"id": "building", "name": "Building", "on_enter": {"start_workflow": build["id"]}, "workflows": [build["id"]],
             "complete_when": "built == true", "transitions": [{"to": "challenged", "is_default": True}]},
            {"id": "done", "name": "Done"},
        ],
        "triggers": [{"event": "project.opened", "starts_journey": True, "start_workflow": challenge["id"]}],
    }
    return challenge, build, journey


def host(outputs, limits=None, engine=None):
    actor, kinds = actors(outputs)
    challenge, build, journey = rework_journey()
    runtime = AwaRuntime(engine={"actors": kinds, **QUIET, **(engine or {})}, limits=limits)
    return runtime.register_workflow(challenge).register_workflow(build).register_journey(journey), actor


def stalls(instance):
    return [e for e in instance["events"] if e["type"] == "journey.stalled"]


def path_of(instance):
    return ">".join(h["stage_id"] for h in instance["stage_history"])


LOOP = {"Challenge": {"challenged": True, "rework_needed": True}, "Build": {"built": True}}
RESET = {"Challenge": {"challenged": True, "rework_needed": True}, "Build": {"built": True, "rework_needed": False}}
# Each round changes the data, so no evaluation loops: only the bound on runs stops it
ALTERNATING = {"Challenge": {"challenged": True, "built": False, "rework_needed": True}, "Build": {"built": True, "challenged": False}}


# -- a loop with nothing changed ----------------------------------------------

def test_a_loop_with_nothing_changed_is_stalled_the_first_time_it_comes_back_and_returns_at_once():
    runtime, actor = host(LOOP)
    started = time.monotonic()
    result = runtime.publish(business_event("project.opened", {"project_id": "p-1"}))
    assert time.monotonic() - started < 2 and result["accepted"]
    instance = runtime.list_journey_instances()[0]
    assert instance["status"] == "active" and instance["stalled"] and instance["stage_id"] == "challenged"
    # Each workflow ran once: nothing is started from an evaluation that loops
    assert actor.calls == ["Challenge", "Build"]
    assert [r["status"] for r in instance["runs"]] == ["completed", "completed"]
    [stall] = stalls(instance)
    assert stall["data"]["reason_code"] == "loop" and stall["data"]["stages"] == ["building", "challenged", "building"]
    assert stall["data"]["stage_name"] == "Challenged" and stall["data"]["owner"] == "Architecture board"
    assert "Building → Challenged → Building" in stall["data"]["reason"] and "reset the facts" in stall["data"]["reason"]


def test_a_journey_whose_workflow_resets_the_facts_takes_the_loop_once_and_leaves():
    runtime, actor = host(RESET)
    runtime.publish(business_event("project.opened", {"project_id": "p-1"}))
    instance = runtime.list_journey_instances()[0]
    assert path_of(instance) == "challenged>building>challenged>done"
    assert not instance["stalled"] and stalls(instance) == []
    assert actor.calls == ["Challenge", "Build", "Challenge"]


def test_a_cycle_of_stages_complete_on_entry_is_stopped_without_any_workflow():
    journey = {
        "id": str(uuid4()), "name": "Ping", "version": "1.0.0", "subject": {"name": "customer", "key": "customer_id"},
        "stages": [{"id": "a", "name": "A", "complete_when": "go == true", "transitions": [{"to": "b"}]},
                   {"id": "b", "name": "B", "complete_when": "go == true", "transitions": [{"to": "a"}]}],
        "triggers": [{"event": "started", "starts_journey": True}],
    }
    runtime = AwaRuntime(engine=QUIET).register_journey(journey)
    runtime.publish(business_event("started", {"customer_id": "c-1", "go": True}))
    instance = runtime.list_journey_instances()[0]
    assert [e["data"]["stages"] for e in stalls(instance)] == [["a", "b", "a"]]
    assert instance["stage_id"] == "b" and instance["status"] == "active"


def test_the_next_event_goes_round_again_only_as_far_as_the_bound_lets_it():
    runtime, actor = host(LOOP)
    runtime.publish(business_event("project.opened", {"project_id": "p-1"}))
    runtime.publish(business_event("project.opened", {"project_id": "p-1", "note": "again"}))
    instance = runtime.list_journey_instances()[0]
    assert len(stalls(instance)) == 2 and len(actor.calls) <= 4


# -- runs per operation -------------------------------------------------------

def test_one_operation_starts_at_most_as_many_runs_as_it_may_and_stalls_the_journey():
    runtime, _ = host(ALTERNATING, limits={"runs_per_operation": 12})
    started = time.monotonic()
    runtime.publish(business_event("project.opened", {"project_id": "p-1"}))
    assert time.monotonic() - started < 5
    instance = runtime.list_journey_instances()[0]
    assert len(instance["runs"]) == 12 and instance["stalled"]
    [stall] = stalls(instance)
    assert stall["data"]["reason_code"] == "runs_per_operation" and stall["data"]["limit"] == 12
    assert stall["data"]["stages"] == ["challenged", "building"]


def test_the_default_is_100_runs_per_operation():
    assert DEFAULT_RUNS_PER_OPERATION == 100
    runtime, _ = host(ALTERNATING)
    runtime.publish(business_event("project.opened", {"project_id": "p-1"}))
    assert len(runtime.list_journey_instances()[0]["runs"]) == 100


def test_each_operation_is_counted_apart():
    runtime, _ = host(ALTERNATING, limits={"runs_per_operation": 6})
    runtime.publish(business_event("project.opened", {"project_id": "p-1"}))
    runtime.publish(business_event("project.opened", {"project_id": "p-1", "note": "again"}))
    instance = runtime.list_journey_instances()[0]
    assert len(instance["runs"]) == 12 and len(stalls(instance)) == 2


def stage(id_, name, flow, complete_when, transitions=None):
    return {"id": id_, "name": name, "on_enter": {"start_workflow": flow["id"]}, "workflows": [flow["id"]],
            "complete_when": complete_when, **({"transitions": transitions} if transitions is not None else {})}


def test_the_stall_names_only_the_loop_not_the_stages_passed_through_once_on_the_way_in():
    # Opened once, then Building <-> Challenged, each round changing the data
    open_, build, challenge = workflow("Open", [act("Open")]), workflow("Build", [act("Build")]), workflow("Challenge", [act("Challenge")])
    journey = {
        "id": str(uuid4()), "name": "Project", "version": "1.0.0", "subject": {"name": "project", "key": "project_id"},
        "stages": [
            stage("opened", "Opened", open_, "opened == true", [{"to": "building"}]),
            stage("building", "Building", build, "built == true", [{"to": "challenged"}]),
            stage("challenged", "Challenged", challenge, "challenged == true",
                  [{"to": "building", "condition": "rework_needed == true"}, {"to": "done", "is_default": True}]),
            {"id": "done", "name": "Done"},
        ],
        "triggers": [{"event": "project.opened", "starts_journey": True, "start_workflow": open_["id"]}],
    }
    _, kinds = actors({"Open": {"opened": True}, **ALTERNATING})
    runtime = AwaRuntime(engine={"actors": kinds, **QUIET}, limits={"runs_per_operation": 12})
    runtime.register_workflow(open_).register_workflow(build).register_workflow(challenge).register_journey(journey)
    runtime.publish(business_event("project.opened", {"project_id": "p-1"}))
    [stall] = stalls(runtime.list_journey_instances()[0])
    assert stall["data"]["reason_code"] == "runs_per_operation" and stall["data"]["limit"] == 12
    assert stall["data"]["stages"] == ["building", "challenged"]
    assert "It went round Building, Challenged." in stall["data"]["reason"]
    assert "Opened" not in stall["data"]["reason"]


def test_the_stall_says_when_nothing_repeats_and_the_operation_simply_starts_more_runs_than_it_may():
    # Five stages in a line, each starting a workflow when entered: no stage is reached twice
    flows = [workflow(name, [act(name)]) for name in "ABCDE"]
    journey = {
        "id": str(uuid4()), "name": "Line", "version": "1.0.0", "subject": {"name": "project", "key": "project_id"},
        "stages": [stage(f["name"].lower(), f"Stage {f['name']}", f, f"{f['name'].lower()} == true") for f in flows] + [{"id": "end", "name": "End"}],
        "triggers": [{"event": "project.opened", "starts_journey": True, "start_workflow": flows[0]["id"]}],
    }
    _, kinds = actors({f["name"]: {f["name"].lower(): True} for f in flows})
    runtime = AwaRuntime(engine={"actors": kinds, **QUIET}, limits={"runs_per_operation": 3})
    for f in flows:
        runtime.register_workflow(f)
    runtime.register_journey(journey)
    runtime.publish(business_event("project.opened", {"project_id": "p-1"}))
    [stall] = stalls(runtime.list_journey_instances()[0])
    assert stall["data"]["stages"] == ["a", "b", "c"] and stall["data"]["limit"] == 3
    assert "passed through Stage A, Stage B, Stage C without repeating a stage" in stall["data"]["reason"]
    assert "limits.runs_per_operation" in stall["data"]["reason"] and "went round" not in stall["data"]["reason"]


def test_the_loop_is_found_in_the_stages_where_runs_started():
    assert cycle_of(["opened", "building", "challenged", "building", "challenged"]) == (["building", "challenged"], True)
    assert cycle_of(["challenged", "building", "challenged"]) == (["challenged", "building"], True)
    # A stage that starts several runs in a row is not a loop
    assert cycle_of(["a", "a", "b", "b", "c"]) == (["a", "b", "c"], False)
    assert cycle_of(["a", "a", "b", "a"]) == (["a", "b"], True)
    assert cycle_of(["x"]) == (["x"], False)


def test_workflows_outside_a_journey_are_not_started_past_the_bound_and_are_named():
    def pair(name, starts_on, publishes):
        start = {"id": str(uuid4()), "name": "Start", "event_type": "start", "event_definition": {"name": starts_on}}
        out = {"id": str(uuid4()), "name": name, "event_type": "message", "event_definition": {"name": publishes, "mode": "publish", "data": []}}
        a = act(name)
        return workflow(name, [a], [edge(start, a), edge(a, out)], [start, out])
    ping, pong = pair("Ping", "ping", "pong"), pair("Pong", "pong", "ping")
    _, kinds = actors({})
    runtime = AwaRuntime(engine={"actors": kinds, **QUIET}, limits={"runs_per_operation": 10}).register_workflow(ping).register_workflow(pong)
    result = runtime.publish(business_event("ping"))
    assert len(runtime.list_runs()) == 10
    assert result["runs_not_started"] == [ping["id"]]


# -- steps per run ------------------------------------------------------------

def test_a_run_that_never_settles_is_left_as_it_is_and_its_journey_is_stalled_naming_it():
    first, again = act("Build"), act("Check")
    build = workflow("Build", [first, again], [edge(first, again), edge(again, first)])
    challenge = workflow("Challenge", [act("Challenge")])
    journey = {
        "id": str(uuid4()), "name": "Project", "version": "1.0.0", "subject": {"name": "project", "key": "project_id"},
        "stages": [{"id": "challenged", "name": "Challenged", "workflows": [challenge["id"]], "complete_when": "challenged == true"},
                   {"id": "building", "name": "Building", "on_enter": {"start_workflow": build["id"]}, "workflows": [build["id"]], "complete_when": "built == true"}],
        "triggers": [{"event": "project.opened", "starts_journey": True, "start_workflow": challenge["id"]}],
    }
    actor, kinds = actors({"Challenge": {"challenged": True}})
    runtime = AwaRuntime(engine={"actors": kinds, **QUIET}, limits={"steps_per_run": 40})
    runtime.register_workflow(challenge).register_workflow(build).register_journey(journey)
    runtime.publish(business_event("project.opened", {"project_id": "p-1"}))
    instance = runtime.list_journey_instances()[0]
    run = next(r for r in instance["runs"] if r["workflow_name"] == "Build")
    assert run["status"] == "running"
    [stall] = stalls(instance)
    assert stall["data"]["reason_code"] == "steps_per_run" and stall["data"]["limit"] == 40
    assert stall["data"]["stages"] == ["building"] and stall["run_id"] == run["run_id"]

    # Letting time pass continues it, for as many steps again
    before = actor.calls.count("Build")
    runtime.tick()
    assert actor.calls.count("Build") > before


# -- tokens under way ---------------------------------------------------------

def fork():
    """A loop that splits in parallel: every pass doubles the tokens"""
    a, b, c = act("Split"), act("Left"), act("Right")
    return workflow("Fork", [a, b, c], [edge(a, b), edge(a, c), edge(b, a), edge(c, a)])


def test_the_token_that_would_split_past_the_bound_fails_with_token_limit_exceeded():
    _, kinds = actors({})
    engine = WorkflowEngine(Workflow.model_validate(fork()), options={"actors": kinds, **QUIET, "limits": {"tokens": 64}})
    assert engine.run(max_steps=10_000)["status"] == "failed"
    failed = next(t for t in engine.tokens if t.status.value == "failed")
    assert failed.get_data("_error_code") == "TOKEN_LIMIT_EXCEEDED"
    assert len(engine.tokens) < 200


def test_the_default_is_1000_tokens_under_way_and_memory_stays_bounded():
    _, kinds = actors({})
    engine = WorkflowEngine(Workflow.model_validate(fork()), options={"actors": kinds, **QUIET})
    tracemalloc.start()
    try:
        assert engine.run(max_steps=10_000)["status"] == "failed"
        _, peak = tracemalloc.get_traced_memory()
    finally:
        tracemalloc.stop()
    assert not [t for t in engine.tokens if t.status.value in ("active", "waiting", "joining")]
    assert len(engine.tokens) <= 2048 and peak < 512 * 1024 * 1024


def test_the_journey_whose_run_it_fails_is_stalled():
    wf = fork()
    journey = {
        "id": str(uuid4()), "name": "Fork", "version": "1.0.0", "subject": {"name": "customer", "key": "customer_id"},
        "stages": [{"id": "open", "name": "Open", "workflows": [wf["id"]], "complete_when": "done == true"}],
        "triggers": [{"event": "opened", "starts_journey": True, "start_workflow": wf["id"]}],
    }
    _, kinds = actors({})
    runtime = AwaRuntime(engine={"actors": kinds, **QUIET, "limits": {"tokens": 32}}).register_workflow(wf).register_journey(journey)
    runtime.publish(business_event("opened", {"customer_id": "c-1"}))
    instance = runtime.list_journey_instances()[0]
    assert [r["status"] for r in instance["runs"]] == ["failed"] and instance["stalled"]
