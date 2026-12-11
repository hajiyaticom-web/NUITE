# NUITÉ — reconstructed project

This folder restores the directory structure expected by the imported TanStack Start source.

## Run locally

1. Install Bun or Node.js.
2. Copy `.env.example` to `.env` and fill in your own Supabase/Lovable values.
3. Install dependencies with `bun install` (or `npm install`).
4. Start the development server with `bun run dev` (or `npm run dev`).

## Important

- The original ZIP was flattened (directories were lost). The source files have been put back into likely paths based on their imports and project config.
- The ZIP did not include the three `*.asset.json` image descriptors or the shadcn UI wrappers. The image descriptors were recreated to reference the included original images; small Radix-based wrappers were added for Dialog, DropdownMenu, Sheet and Sonner.
- The original `.env` file was intentionally not copied. Use `.env.example` and add your own credentials in a private environment.
- Login, admin, orders, checkout and product data depend on the configured Supabase and Lovable Auth services. Reusing the source code does not copy the live database or its records.
- `@lovable.dev/lovable-auth-js` is part of the original integration; authentication may need additional setup if you move away from Lovable hosting.
