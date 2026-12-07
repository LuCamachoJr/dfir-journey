---
title: "ForenSynth AI v2.4: evidence first, analyst reviewed"
slug: "forensynth-v24-evidence-beta"
date: 2026-10-12T00:00:00-04:00
description: "A beta focused on source preservation, traceable findings, a local desktop workflow, and basic STIX 2.1 export."
tags: ["ForenSynth AI", "DFIR", "STIX", "Evidence"]
---

ForenSynth AI v2.4 moves the project toward an evidence model that an analyst can inspect. The beta code is available in [draft PR #10](https://github.com/LuCamachoJr/ForenSynth-AI/pull/10). It is not a claim of validated production readiness.

## What changed

- **Evidence preservation:** original detection export bytes, SHA-256 artifact hashes, and a run manifest.
- **Normalized records:** individual and aggregate Chainsaw detections, unique events, rule matches, hosts, users, and process fields.
- **Visible coverage:** full parsed evidence stays in exports; selected, omitted, rejected, and AI-skipped records are recorded separately.
- **Offline reporting:** a useful report can be generated without an API key.
- **Referenced AI findings:** optional cloud outputs must cite supplied evidence IDs and remain pending analyst review.
- **STIX 2.1:** observations and behavior notes are exported; indicators require an explicit analyst assessment.
- **Windows/Linux desktop:** a local GUI for choosing inputs, generating reports, and verifying run checksums.

## The distinction that matters

“A Sigma rule matched” is an observation. “This system is compromised” is an interpretation that needs supporting context. Repeated alerts can reflect an attacker, an authorized simulation, or routine administration.

Referencing evidence improves traceability. It does not prove a model's statement is correct. The analyst remains responsible for verifying the claim, checking missing telemetry, and deciding what action is justified.

## A local desktop workflow

The GUI defaults to offline processing. It uses the same package as the CLI. Cloud synthesis requires an explicit choice and authorization to send selected evidence fields. API keys are read from the environment rather than saved in project outputs.

Each completed run has a SHA-256 manifest. The GUI and CLI can recheck it later. Checksums detect changes relative to a manifest; unsigned manifests do not establish publisher identity or replace a documented chain of custody.

[Desktop setup and packaging](https://github.com/LuCamachoJr/ForenSynth-AI/blob/feature/v2.4-evidence-beta/docs/DESKTOP.md) · [v2.4 source](https://github.com/LuCamachoJr/ForenSynth-AI/tree/feature/v2.4-evidence-beta)

## Inspect the output

Open the [generated synthetic demonstration report](/dfir-journey/forensynth/v2.4-demo/) to inspect the actual output. Its data is deliberately synthetic and does not represent a live incident.

The [historical v2.3.4 report](/dfir-journey/forensynth/2025-11-02-polish-run/) remains available as an earlier lab artifact. Its generated interpretations should be read in their simulation context.

## Trace a Finding: the same match, two different decisions

[**Open the interactive walkthrough**](/dfir-journey/forensynth/trace-a-finding/). Pick a case, inspect the source record, follow its references into the ForenSynth report, and commit to a disposition before clicking **Check my call**. Both cases are fictional. The exercise tests whether you can explain a decision from the evidence, not whether you can recognize a rule name. The worked answers are below.

### 1. Read the source record

Both modeled records are Windows System log **Event ID 7045**, from **Service Control Manager**. That records a service installation; it does not by itself prove the service ran or that the host was compromised. Start with the host, service name, UTC timestamp, and event record ID. Record IDs are scoped to a host and channel, not globally unique. [Microsoft's Windows event reference](https://learn.microsoft.com/en-us/troubleshoot/windows-server/performance/troubleshoot-unexpected-reboots-system-event-logs) documents the event.

### 2. Follow the match into the report

Both records are paired with the same **Lab service registration** rule in the bundled synthetic detection fixture. ForenSynth v2.4 beta generated **two matches, two unique events, and one deterministic finding grouping those matches**. The finding's count is an observation, not a compromise claim.

In [the normalized evidence JSON](/dfir-journey/forensynth/trace-a-finding/evidence.json), start with the finding's `evidence_refs`. Find each detection by ID; its `event_refs` lead to the matching event. The event's `raw_refs` locate its document in [the detection fixture](/dfir-journey/forensynth/trace-a-finding/synthetic-detections.json). The [actual engine report](/dfir-journey/forensynth/trace-a-finding/report.html) includes the finding and both detection IDs. If any hop is missing or points to the wrong host, stop and correct the handoff before interpreting it.

### 3. Check authorization, then make the call

| Case | Source record | Independent context | Supported decision |
| --- | --- | --- | --- |
| A | System record **701**, `LAB-OPS01`, **14:06:15 UTC**: Lab Inventory Helper | **CHG-101** approved that same service and host from **14:00–14:15 UTC**; the change owner confirmed completion. | **Close as an authorized change.** The rule matched correctly; the activity was authorized. |
| B | System record **702**, `LAB-OPS02`, **14:18:40 UTC**: Lab Sync Helper | **CHG-202** covered the service and time, but approved **LAB-OPS01 only**. The change owner confirmed LAB-OPS02 was outside scope. | **Escalate the out-of-scope change.** Confirm who made it and seek corroboration of execution before drawing a compromise conclusion. |

**What could change the call?** A verified amendment covering LAB-OPS02 at the event time could make Case B authorized. If the approval record or owner confirmation were missing, document that you cannot confirm authorization rather than treating missing evidence as proof of compromise.

### What AI did and did not do

The report was generated **offline with AI disabled**. ForenSynth parsed, linked, and counted the supplied records; it did not decide whether either change was approved. The walkthrough adds synthetic change-ticket context and a human-authored review rubric. AI assisted with implementation and documentation, not with the exercise's runtime decisions.

### Reproduce it

Use the [pinned source, commands, and hashes](/dfir-journey/forensynth/trace-a-finding/reproduce.txt) to regenerate the report from the downloadable fixture. You should get two matches and two unique events. This reproduces the **detection-export-to-report** handoff, not live EVTX acquisition or an actual Chainsaw/Sigma hunt. GitHub Pages serves the finished files; the exercise does not upload evidence, call a model, or change a system.

## What runs on GitHub Pages

GitHub Pages serves the generated HTML, not the Python engine, Chainsaw, or Windows telemetry collector. The fixture starts after the hunt stage; no data is sent to an AI provider. On December 7, 2026, I regenerated the report offline from draft PR #10 at `5b9ae15495629bfe812670b6467e803da494d63d`: three matches, three unique retained events, and seven artifact hashes verified. The generated HTML matched the live page apart from its generation timestamp.

This is a parser/reporting fixture, not a native event-schema example. Some synthetic records use simplified channel/provider values. The separate Trace a Finding exercise above uses synthetic service-installation records with explicit authorization context.

## What still needs validation

The automated suite exercises parsing, aggregates, coverage, reference checks, bounded mocked AI calls, export escaping, and STIX semantics. Live model behavior, real EVTX hunting, platform deployment, and analyst time savings require separate evaluation.

The next useful test is a comparison against labeled benign, malicious, and simulated datasets, followed by independent analyst feedback. Measure unsupported claims and critical misses alongside any reporting time saved.
