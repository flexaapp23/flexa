Project component organization (added barrel files)

- `components/index.ts`
  - Top-level barrel to re-export commonly used components.
- `components/animated/index.ts`
  - Group for animated and interactive components (FAB, animated cards, wiggling cards).

Why this approach:
- Doesn't move files, so imports in the codebase remain valid.
- Provides clear grouped entry points for future refactors.

Next steps you can ask me to perform:
- Physically move files into subfolders and update imports across the project.
- Create `components/ui/index.ts` to consolidate UI primitives.
- Run a codemod to update imports automatically across the repo.
