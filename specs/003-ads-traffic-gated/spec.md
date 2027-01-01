# Feature Specification: Ads Implementation (Traffic-Gated)

**Feature Branch**: `003-ads-traffic-gated`

**Created**: 2026-12-31

**Status**: Draft — **execution gated** (see FR-001)

**Input**: User description: "NDA-313 — only triggers past ~10k visits (strategy §2: ads earn ~$30/mo at 45k pageviews, so they are a fallback, not a foundation). Includes ad network choice, placement, consent; Pro's ad-free entitlement already covers removal. Do not start before the traffic gate."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Gate holds until traffic earns it (P1)

No ad code ships or renders until the site clears the traffic gate (~10k visits; network thresholds from strategy §7: AdSense no minimum, Journey 5k sessions, Raptive 25k pageviews). The gate is checked before any implementation work begins.

**Why this priority**: The issue's own instruction — ads are a fallback, not a foundation; starting early spends effort for ~$30/mo.

**Independent Test**: Before any task in this feature starts, recorded traffic (analytics) shows ≥ gate; otherwise the feature stays in Backlog.

### User Story 2 - Free users see ads, Pro users never do (P1, post-gate)

A signed-out or free-tier visitor sees non-intrusive ad placements; a Pro subscriber sees none — the standing ad-free entitlement (strategy §4) enforced at render time.

**Why this priority**: The monetization pairing: ads fund free, Pro buys relief.

**Independent Test**: Same page as free and as Pro: ads render only for free; Pro DOM contains no ad slots.

**Acceptance Scenarios**:

1. Given a free visitor past the gate, when a page with a placement loads, then the ad renders and the standing affiliate-style disclosure norms are respected.
2. Given a Pro visitor, when any page loads, then no ad slot is rendered or fetched.
3. Given an EU visitor, when ads would render, then consent is obtained before any ad request (regime per strategy §5 posture).

### User Story 3 - Operator picks the network (P2, post-gate)

The operator selects the ad network that matches current traffic (AdSense at low volume; evaluate Journey/Raptive at their thresholds), with switch cost kept low.

**Independent Test**: Swapping networks changes one config surface, not template code throughout.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001 (the gate)**: No ad code may be implemented or merged while traffic < ~10k visits (strategy §2). Verification of current traffic is task zero; failing the gate keeps this feature in Backlog.
- **FR-002**: Ad slots MUST render only for non-Pro users; Pro's ad-free entitlement (already in the matrix) MUST gate both rendering and ad-network fetches.
- **FR-003**: Placements MUST NOT sit between the five guaranteed verbs and their content (protect the free flow — same principle as strategy §6's no-price-column rule); no ads on card detail pages next to images (accepted-risk posture, strategy §5).
- **FR-004**: Consent: where required (EU/UK), no ad request fires before consent; follow the conservative disclosure posture already adopted for affiliates.
- **FR-005**: Network choice MUST be configuration (one surface), selected per strategy §7 thresholds: AdSense (no minimum) → Journey (5k sessions) → Raptive (25k pageviews).
- **FR-006**: Ad presence MUST NOT affect the five guaranteed verbs, search, validation, or share flows (regression-checked).

### Key Entities

- **Ad placement**: named slot (e.g., gallery-below-fold), network config, consent requirement.
- **Entitlement**: existing `isPro` derivation gates ad rendering (no new state).

## Success Criteria *(mandatory)*

- **SC-001**: Gate verified with recorded traffic before implementation starts.
- **SC-002**: Free vs Pro render test passes (ads only for free).
- **SC-003**: EU consent blocks ad requests until granted; granted state persists.
- **SC-004**: Core flows (build/search/validate/share) show no visual or behavioral regression with ads enabled.
