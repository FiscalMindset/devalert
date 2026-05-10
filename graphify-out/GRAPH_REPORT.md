# Graph Report - /Volumes/algsoch/devalert  (2026-05-10)

## Corpus Check
- Corpus is ~6,552 words - fits in a single context window. You may not need a graph.

## Summary
- 88 nodes · 117 edges · 11 communities (10 shown, 1 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_Dashboard UI|Dashboard UI]]
- [[_COMMUNITY_Format Utilities|Format Utilities]]
- [[_COMMUNITY_Source Configuration|Source Configuration]]
- [[_COMMUNITY_Model Preferences|Model Preferences]]
- [[_COMMUNITY_Source Management|Source Management]]
- [[_COMMUNITY_Notification UI|Notification UI]]
- [[_COMMUNITY_Schema Validation|Schema Validation]]

## God Nodes (most connected - your core abstractions)
1. `useKestraStore` - 7 edges
2. `useNotificationStore` - 7 edges
3. `kestraApi` - 6 edges
4. `usePreferenceStore` - 5 edges
5. `App()` - 3 edges
6. `Dashboard()` - 3 edges
7. `useSourceStore` - 3 edges
8. `Navbar()` - 2 edges
9. `timeAgo()` - 2 edges
10. `NotificationCard()` - 2 edges

## Surprising Connections (you probably didn't know these)
- `Navbar()` --calls--> `useNotificationStore`  [EXTRACTED]
  src/components/Navbar/Navbar.jsx → src/stores/notificationStore.js
- `PreferencePanel()` --calls--> `usePreferenceStore`  [EXTRACTED]
  src/components/PreferencePanel/PreferencePanel.jsx → src/stores/preferenceStore.js
- `KestraLink()` --calls--> `useKestraStore`  [EXTRACTED]
  src/components/KestraLink/KestraLink.jsx → src/stores/kestraStore.js
- `Preferences()` --calls--> `usePreferenceStore`  [EXTRACTED]
  src/pages/Preferences.jsx → src/stores/preferenceStore.js
- `App()` --calls--> `useNotificationStore`  [EXTRACTED]
  src/App.jsx → src/stores/notificationStore.js

## Communities (11 total, 1 thin omitted)

### Community 0 - "Dashboard UI"
Cohesion: 0.22
Nodes (6): Dashboard(), KestraLink(), Navbar(), App(), useKestraStore, useNotificationStore

### Community 1 - "Format Utilities"
Cohesion: 0.14
Nodes (3): LOG_LEVEL_COLORS, STATUS_COLORS, STATUS_ICONS

### Community 2 - "Source Configuration"
Cohesion: 0.22
Nodes (4): cronToHuman(), CustomSourceBuilder(), EXTRACTION_FIELDS, kestraApi

### Community 3 - "Model Preferences"
Cohesion: 0.27
Nodes (6): MODELS, Preferences(), DIGEST_INTERVALS, PreferencePanel(), SKILL_LEVELS, usePreferenceStore

### Community 4 - "Source Management"
Cohesion: 0.24
Nodes (4): STATUS_DOT, SourceGrid(), VISUAL_SOURCES, useSourceStore

### Community 5 - "Notification UI"
Cohesion: 0.29
Nodes (5): NotificationCard(), RELEVANCE_ICONS, timeAgo(), TYPE_COLORS, TABS

## Knowledge Gaps
- **14 isolated node(s):** `coralSchema`, `FIELD_LABELS`, `STATUS_COLORS`, `STATUS_ICONS`, `LOG_LEVEL_COLORS` (+9 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `kestraApi` connect `Source Configuration` to `Dashboard UI`, `Model Preferences`, `Source Management`?**
  _High betweenness centrality (0.037) - this node is a cross-community bridge._
- **What connects `coralSchema`, `FIELD_LABELS`, `STATUS_COLORS` to the rest of the system?**
  _14 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Format Utilities` be split into smaller, more focused modules?**
  _Cohesion score 0.14 - nodes in this community are weakly interconnected._