# Security Policy

## Supported versions

AIVO is under active development. Security fixes are prioritized for the current supported deployment; no historical version support commitment is made.

## Reporting a vulnerability

**Do not disclose vulnerabilities in public GitHub issues or discussions.**

Preferred reporting channel: GitHub private vulnerability reporting, **if enabled** in the repository's Security settings.

If private vulnerability reporting is not enabled, contact the verified security contact published by the project operator: **[SECURITY_CONTACT_EMAIL - REQUIRED BEFORE PUBLICATION]**.

Please include:
- Affected component and version/commit
- Reproduction steps and expected/actual behavior
- Impact and any relevant logs with secrets/personal data removed
- Suggested remediation, if available

Do not access or alter other users' data, perform destructive testing, or publish exploit details without authorization.

## Response expectations

The maintainers will triage reports based on severity and available resources. No fixed acknowledgement or remediation SLA is promised until a staffed security process is established.

## Scope and safeguards

Priority areas include authentication/OTP and OAuth, session security, D1 access control, AI provider data transfers, sensitive fitness/nutrition records, upload validation, and Cloudflare Workers configuration.

Secrets must not be posted in issues, PRs, or logs. If a credential is exposed, follow the operator's incident response process and rotate it promptly through authorized channels.

> Publication gate: enable a verified private reporting channel or replace the placeholder above before publishing this policy as operational.
