# Sprint delivery workflow

Start each Sprint-N from the latest sprint-delivery. Use the existing branch spelling on GitHub.

| Contributor | Work branch |
| --- | --- |
| Ehteshan | EhteshanWork |
| Hassan | HassanWork |
| Husnain | HusnainWork |
| Hashir | HashirWork |

1. Fast-forward the contributor's branch from Sprint-N before starting a task. If it has diverged, inspect unmerged work before synchronizing.
2. Confirm the actual author and GitHub-linked email before committing. Check each outgoing commit with git log --format="%h %an <%ae> %s" origin/Sprint-N..HEAD. Branch ownership alone does not establish authorship. Each member should push with their own account for individual push attribution.
3. Push to the member's work branch and open a pull request into Sprint-N. Preserve individual commits with a merge commit. Check the diff and CI results.
4. Update docs/sprint-N with a PDF covering scope, contributors, tasks, PR references, test evidence, open defects and next steps. Route the report through its author's work branch.
5. Review the integrated sprint and merge Sprint-N into sprint-delivery by pull request. Record the delivery PR in the sprint log. Keep incomplete device checks visible.
