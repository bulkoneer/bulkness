---
name: release-note-draft
description: Draft release notes for a set of changes before a release. Use when the person asks what changed since the last release and the answer must be readable by someone outside the project.
---

# Release note draft

Draft, do not publish. Publishing is the person's decision.

## What this skill is for

A release is about to be made and the change list exists only as commit messages. The skill turns that list into notes a user can act on. It is not the right skill when the person wants a commit summary for internal use: that answer needs no audience translation.

## Steps

1. Take the change set the person named: a revision range, a tag pair, or a list. If the range is not named, ask once; do not guess a range.
2. Read the changes, not only the subjects. Group them by the effect a user would notice.
3. Drop entries with no user-visible effect, and keep them in a separate "internal" line only if the audience benefits.
4. For each entry write: what changed, who is affected, and what the reader must do, if anything.
5. Mark every claim you could not confirm from the diff as `unverified` rather than deleting it.

## Result

A draft note file or message with grouped entries, an explicit `unverified` list, and the revision range it was derived from. Nothing is published and no file outside the requested output is touched.

## Boundaries

Version numbering, changelog file conventions, and the release itself belong to the release procedure of the project, not to this skill.
