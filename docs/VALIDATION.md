# Demo validation record

Earlier revisions were checked on Linux with .NET SDK 10.0.405, Node.js 24.24.0, npm 11.21.3, and
Chromium 158.

- Vue SFC, TypeScript, and TSX type checks passed.
- Production builds produced the WLS platform NuGet package, npm SDK packages, plugin ESM, backend
  DLLs, and publish directory.
- The production host loaded the built-in system plugin and external Orders plugin. API calls, SPA
  routing, and order creation and approval worked in the browser.
- The development host loaded the Orders Debug DLL from its plugin output directory. The host output
  and dependency manifest did not contain the Orders DLL as a direct dependency.
- Portable PDB identifiers matched the plugin DLL, and controller source checksums and sequence
  points matched.

The demo uses in-memory data and trusted plugins. Production authentication, persistence, signing,
and complex dependency isolation are not implemented.
