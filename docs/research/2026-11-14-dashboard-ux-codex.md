Read [LenGentic’s home](/C:/CODE/lengentic/platform/dashboard/src/app/page.tsx), its Runs/Recommendations pages, and the [arms-os template](/C:/CODE/arms-os/tools/dashboard/template.html). No files changed.

1. **Make the first screen actionable.** Replace the current 44rem status column with arms-os’s 12-column grid, approximately 1200px wide. Order: four KPIs → failed runs beside Improve → chart → task details. Keep KPIs and **Plan & run** above the desktop fold.

2. **Build Improve around evidence.** Group related failures and recommendations into actionable rows: proposed change, affected workflow, failed-run count, supporting recommendation. Show three initially. Preserve links to evidence and counterexamples; avoid invented severity scores or promised savings.

3. **Make Plan & run a reviewable launch.** Open a drawer showing selected issues, repository/branch, Claude Code access, and execution/merge policy. One explicit confirmation launches it. Show launch acknowledgement and a terminal link; if the local launcher is unavailable, offer setup instructions and a copyable command.

4. **Keep execution visible after launch.** Show task counts for **Planned / Running / Merged / Blocked**, plus named tasks and latest updates. Blocked tasks need a reason and next action. Results should link to changes, checks, and merge evidence; distinguish “merged” from “improvement verified.” Prevent duplicate launches and offer cancellation.

5. **Give KPIs precise scopes.** Use large tabular numbers with short labels: **Runs today**, **Failed today**, **Stale now**, **Open recommendations**. Explain timezone and stale threshold. Link each tile to its matching list. Copy arms-os’s compact typography; keep run volume neutral rather than treating increases as success.

6. **Make failed runs easy to investigate.** Show five recent failures with workflow/version, error summary, failure time, and **View run**. Lead with readable names; keep IDs secondary and copyable. Link directly to relevant errors in run detail where possible.

7. **Use daily bars for run volume.** Copy arms-os’s restrained chart styling and expandable table. Offer 7/30/90 days; stack counts by run status with a labeled legend and exact-count tooltips. Mark today as partial, distinguish missing data from zero, and let a day open matching runs.

8. **Keep navigation persistent.** Use **Dashboard · Runs · Recommendations · Event log**, with Dashboard → Runs → Run breadcrumbs. Preserve filters on return. Move API/database health into a compact header indicator with expandable diagnostics. The reviewed app has no event-log page or improve-task UI; those are new destinations.

9. **Design states per card.** Use stable skeletons during loading. Separate “No runs yet—connect telemetry,” “No failures,” and “Analysis hasn’t run.” On errors, show **Unavailable**, retry, and any last-successful timestamp—not zero. Keep unaffected cards usable; retain explicit, on-demand analysis.

10. **Copy the theme system; strengthen accessibility.** Keep arms-os’s subtle borders, restrained surfaces, and system theme plus saved override, using LenGentic’s green accent. Use text/icons alongside status colors, visible keyboard focus, accessible chart tables/tooltips, restrained progress announcements, and reduced motion. On mobile, stack failures and Improve before the chart.

Illustrative content and counts:

```text
+-----------------------------------------------------------------------+
| LenGentic   Dashboard  Runs  Recommendations  Event log   Theme: System |
| Dashboard                         API/DB: Healthy   Updated 12s ago   |
+-----------------+-----------------+-----------------+------------------+
| Runs today      | Failed today    | Stale now       | Open recs        |
| 128             | 7               | 2               | 6                |
| Asia/Jerusalem  | View failures > | View stale >    | Review >         |
+-----------------+-----------------+-----------------+------------------+
| Recent failed runs                  | Improve your agents             |
| Workflow       Error        When    | Retry tool timeouts             |
| research v3    Timeout      8m ago > | 4 failed runs · 1 recommendation |
| checkout v2    Tool error  23m ago > | Evidence >   Counterexamples >   |
| ...                                 |                                 |
| View all failures >                 | 3 opportunities   [Plan & run]   |
+-------------------------------------+---------------------------------+
              --- Approximate desktop fold ---
+-----------------------------------------------------------------------+
| Runs per day                                  [7d] [30d] [90d]       |
|       |       ##    ##                                                |
|       |  ##   ## ## ##    Daily status counts                          |
|       +--------------------------                         Table view v |
+-----------------------------------------------------------------------+
| Improve plan #12                                  Details >  Logs >   |
| Planned 2       Running 1       Merged 3       Blocked 1                |
| Retry timeout handling       Running       Started 2m ago             |
| Update tool permissions      Blocked       Repository access needed > |
| Latest result: checks passed · View changes >                         |
+-----------------------------------------------------------------------+
```
