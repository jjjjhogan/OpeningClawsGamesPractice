# Operations

## Create The Next Agent Task

```powershell
.\idea-dev-pipeline\scripts\New-AgentTask.ps1
```

This creates `.pipeline/current-task.md` from:

- `prompts/developer-agent.md`
- `docs/development-rules.md`
- `docs/integration-contract.md`
- the selected bug or idea Markdown file

## Check Queue Status

```powershell
.\idea-dev-pipeline\scripts\Get-PipelineStatus.ps1
```

## Recommended OpenClaw Use

Start a fresh development session with `.pipeline/current-task.md` as the initial task. Let that session complete exactly one item, then run the status script again.

## Suggested Cron Use

Use cron only when you want autonomous periodic processing. For manual control, keep the workflow explicit: add idea, generate task, run agent, review integration.
