---
name: Dependency installation constraints
description: Handling blocked transitive dependencies during workspace installation
---

When the package firewall rejects an older transitive dependency, check the parent package and update it through normal dependency resolution rather than bypassing the registry.

**Why:** Imported lockfiles can retain blocked versions even after the application’s direct dependencies have been installed successfully.

**How to apply:** Complete a root workspace installation after targeted package updates; a successful filtered install does not ensure that sibling workspace packages have their dependencies linked.
