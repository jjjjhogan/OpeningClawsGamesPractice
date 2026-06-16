# Student Exercise

In this exercise you will make your own autonomous idea-development pipeline.

## Setup

1. Fork or clone this repository.
2. Create a new branch for your version.
3. Copy `ideas/_template.md` to `ideas/inbox/<your-project-idea>.md`.
4. Fill in your project idea.
5. Generate an agent task:

```powershell
.\scripts\New-AgentTask.ps1
```

6. Use `.pipeline/current-task.md` as the prompt/context for your coding agent.

## Your Goal

Customize the pipeline so it fits your own development workflow. You might change:

- The idea template
- The agent instructions
- The integration contract
- The project registry schema
- The scripts that select the next task

## Submission Checklist

- [ ] Your idea Markdown file is complete.
- [ ] Your generated task makes sense.
- [ ] Your pipeline rules are clear.
- [ ] Your registry and changelog are updated after integration.
- [ ] Your final repository can be cloned and run by someone else.

## Helpful Commands

```powershell
.\scripts\Get-PipelineStatus.ps1
.\scripts\New-AgentTask.ps1
```
