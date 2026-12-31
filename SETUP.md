# AIVO GitHub Community & Repository Setup

Copy these files into the repository root, preserving `.github/` paths.

## Files

- `LICENSE`: **draft proprietary notice**, not an open-source license. Confirm owner and year or replace after an explicit license decision.
- `CONTRIBUTING.md`: contribution and PR workflow.
- `SECURITY.md`: private vulnerability reporting instructions; contact is a placeholder.
- `CODE_OF_CONDUCT.md`: community behavior expectations; contact is a placeholder.
- `SUPPORT.md`: support routing without pretending an email/ticket system exists.
- `.github/PULL_REQUEST_TEMPLATE.md`: PR checklist.
- `.github/ISSUE_TEMPLATE/*`: bug and feature request forms.

## GitHub settings to verify

1. **Settings > General > Features:** enable Issues if public issue intake is desired.
2. **Settings > Security / Code security:** enable private vulnerability reporting where available, and CodeQL/code scanning.
3. **Settings > Rules > Rulesets:** protect `main`, require PR and real passing CI checks.
4. **Settings > General > Pull Requests:** prefer squash merge and delete head branches after merge.
5. **Settings > Environments:** require approvals for production deployment if the team/process supports it.

## Before publishing

- Decide whether the repository is proprietary or open source. Do not accidentally adopt MIT/Apache/GPL without an ownership and distribution decision.
- Replace copyright owner/year and all contact placeholders with verified details.
- Confirm public Issues and security reporting channels are monitored.
- Confirm links to public AIVO pages resolve and their legal content is approved.
- Verify GitHub UI recognizes the community files after merge to the default branch.
