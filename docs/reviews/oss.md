# oss review

- **Role**: oss v1
- **Date**: 2026-11-23

Status: `in-progress`.

Writing: STE100~80. Short sentences, active voice, one idea per sentence, same word for the same thing. Keep about 20% natural tone. Keep findings and summaries short and actionable.

Findings distilled from [the audit](../audits/oss.md). A finding this run no longer reports is
flipped to resolved and kept one run for visibility, then removed.

Details for every id sit in [the audit](../audits/oss.md).

| Finding | Severity | Status | Evidence           | Summary                                                                                      |
| ------- | -------- | ------ | ------------------ | -------------------------------------------------------------------------------------------- |
| E1      | high     | open   | docs/audits/oss.md | License stays a pointer file. Hosts return NOASSERTION.                                      |
| E2      | high     | open   | docs/audits/oss.md | Three docs disagree on the install route. server.json advertises a missing package.          |
| E6      | high     | open   | docs/audits/oss.md | Protection is off. GOVERNANCE cites owner action 16.5 that no plan holds.                    |
| E7      | high     | open   | docs/audits/oss.md | Scorecard counts 0 approved changesets of 30. One human reviewer owns CODEOWNERS.            |
| E3      | medium   | open   | docs/audits/oss.md | Two minimum Node versions are in force. CONTRIBUTING says 20, README says 24.                |
| E5      | medium   | open   | docs/audits/oss.md | CONTRIBUTING promises a needs-triage label and stale automation the repo lacks.              |
| E8      | medium   | open   | docs/audits/oss.md | No release is signed or carries provenance. Four of five shipped inside 53 minutes.          |
| E10     | medium   | open   | docs/audits/oss.md | SECURITY-INSIGHTS.yml says rule, not rule-mcp. It cited a missing plan and is 73 days stale. |
| E11     | medium   | open   | docs/audits/oss.md | The repository sets no topics and keeps discussions off. README has no badge and no example. |
| E12     | medium   | open   | docs/audits/oss.md | The only outside pull request closed in 34 seconds, unmerged, with no review.                |
| E17     | medium   | open   | docs/audits/oss.md | README states counts and links. It carries no usage example.                                 |
| E4      | low      | open   | docs/audits/oss.md | The first copy-paste step names a directory the clone does not create.                       |
| E15     | low      | open   | docs/audits/oss.md | GOVERNANCE promises an annual funding summary the section does not carry.                    |
| E16     | low      | open   | docs/audits/oss.md | 1.4 GB of ignored build and worktree state sits inside the checkout.                         |
| E9      | low      | open   | docs/audits/oss.md | Supply-chain checks score 9 to 10. Five dependabot pull requests stay open.                  |
| E13     | low      | open   | docs/audits/oss.md | The reported test failure does not reproduce at HEAD.                                        |
| E14     | low      | open   | docs/audits/oss.md | The community profile reports 100 percent. It does not see the two issue forms.              |
| E18     | low      | open   | docs/audits/oss.md | 1515 commits in 130 days produced 250 ADRs and 4 open checkboxes.                            |
