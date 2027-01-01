# Protocol

**Status: not yet written.**

- **How things should behave is explored in [`../requirements/`](../requirements/)**,
  which is raw material until we review it.
- **This directory holds the wire contract**: message *semantics* (derived from
  requirements, reviewed by humans) and message *schemas* (generated from the
  implementation, pinned at a release boundary, validated against `fixtures/`).

Schemas here are **generated artifacts, not hand-authored source.** Do not write
one before the requirement it serves exists.

## What belongs here

The behavioural contract between a Shabad OS server and its clients, transport
independent — LAN-direct and relay carry identical messages, so nothing
transport-specific belongs here.

- **Message catalogue** — every client→server and server→client message, its
  payload shape, and when it is sent. Backed by JSON Schemas with fixtures.
- **Session state model** — what a session owns, what is broadcast on connect,
  what a late-joining client receives.
- **Concurrency rules** — the proposal so far: commands name the line they want, never
  "next", so two people pressing at once land on the same line. A controller works out the
  next line from its own position, not the last one the server confirmed, or a fast double
  press is lost on a slow connection. The server's broadcast always wins, and the projected
  display only ever shows what the server confirmed.
- **Reconnection and resync**, including the sequence-id question reconnection
  raises on any transport.
- **Addressing** — view modes and named overlay routes,
  including unknown-overlay-name behaviour and overlay identifier naming rules.
- **Auth** — the PIN gate distinguishing viewing from control. Note the deliberate
  asymmetry: local viewing stays unauthenticated.

## Writing order

Do not write this spec by transcribing v2's messages
([presenter-capabilities.md §17](../presenter-capabilities.md) catalogues them).
Several encode choices we may not repeat, such as the single global overlay and the four
duplicated language configurations. Leaving a feature out needs a maintainer's yes. Write the contract from
what the new Presenter needs, and use the v2 catalogue only to check that nothing real
got dropped.
