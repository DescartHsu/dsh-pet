# Agent Note: Red whale on the rc and alpha hosts

Status: implemented

## Problem

DSH 0.2.2-rc.5 rejects the red.1 manifest. Its client loader also drops the stylesheet metadata used by 0.2.3-alpha.3.

## Decision

Build under the public fork name. Share the compiled CSS between the metadata producer and a plugin-lifetime style effect on hosts without the active module record API. Keep the existing host admission checks. Accept the upstream 0.2.2 release cohort from rc.2 and the 0.2.3 cohort from alpha.3.

## Alternatives considered

A wildcard peer range would admit hosts that lack required services. A second copy of the CSS maintained by hand would drift from the compiled class names.

## Consequences

Compatibility checks must exercise both the renderer-owned stylesheet path and removal of legacy styles on disposal. New DSH cohorts require a compatibility check before widening the range.
