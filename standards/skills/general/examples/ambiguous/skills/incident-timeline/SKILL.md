---
name: incident-timeline
description: Reconstruct the timeline of an incident from available records. Use after an incident is over, when the order of events and the first symptom must be established before anyone proposes a cause.
---

# Incident timeline

Reconstructing order of events. Proposing a cause is a different activity and is not part of this procedure.

## Steps

1. Collect the available records: the incident log, chat exports, and the deployment history.
2. Establish the first symptom: the earliest observation that a user or monitor would have noticed.
3. Order the events by observed timestamps, not by the order they were discussed.
4. Mark every event whose timestamp is missing or contradicted as `uncertain` and keep it in the timeline.
5. Report the timeline with the source of each event.

## Result

A timeline with one source reference per event and an explicit list of uncertain events. Delivered as the answer to the request.

## Notes

The procedure assumes the incident log exists somewhere in the project and does not say where to look when it does not.
