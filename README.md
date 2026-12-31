# 🎯 MindCanvas provides a single space for organizing everything that matters similar to [Notion](https://www.notion.so/). It offers a clean and open surface for thinking, writing, and planning. It is made using NextJS, Tailwind CSS, Typescript, [EdgeStore](https://edgestore.dev/) For Storing Images, [Clerk](https://clerk.com/) For Authentication, [Convex](https://www.convex.dev/) As Our Database

## 🎯 Getting Started
First, Clone The Repo The Repository
```bash
git clone https://github.com/psykat1116/MindCanvas.git
```

## 🎯 Start The Server
Start The Server on the Local Server. Change The Folder Name To Lower Case.
```bash
cd MindCanvas
bun install
bun run dev
```

## 🎯 Setup The .env.local File
Create a .env.local File In The Root Folder With The Given Environment Variable
```bash
CONVEX_DEPLOYMENT=
NEXT_PUBLIC_CONVEX_URL=
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
EDGESTORE_ACCESS_KEY=
EDGESTORE_SECRET_KEY=
CONVEX_DEPLOY_KEY=
```

## 🎯 Setup Edge Store
Log In to the [Edge Store](https://edgestore.dev/) And Add A New Project. You Will Get Two Key
```bash
EDGESTORE_ACCESS_KEY=
EDGESTORE_SECRET_KEY=
```

## 🎯 Setup Clerk Authentication
Login Into The [Clerk](https://clerk.com/) Create A New Project And Select What Login Option You Want To Keep Then Create The Project. You Will Get Two Key
```bash
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
```

## 🎯 Setup Convex And Integrate With Clerk Authentication
Create An Account In [Convex](https://www.convex.dev/) And Create A New Project
```bash
bun add convex
```

Go To The [Convex & Clerk](https://docs.convex.dev/auth/clerk) And Go Through The Following Steps Mentioned Below Complete Upto `Step 4` and then Run The Following Commands.
```bash
bun add @clerk/react
bunx convex dev
```

At The Time Of Development `bunx convex dev` Must Run All The Time During Development. The `Deployment URL` Will Be In Settings In Development Mode Then Put It To The Variable.
```bash
NEXT_PUBLIC_CONVEX_URL=
```

At The Time Of Deploying Go To The Project Details In Change From `Development` To `Production`.Then Go To The Project Settings and Copy The `Deployment URL` to `NEXT_PUBLIC_CONVEX_URL` And Create a New `Deploy Key` And Paste It To `CONVEX_DEPLOY_KEY`
```bash
NEXT_PUBLIC_CONVEX_URL=
CONVEX_DEPLOY_KEY=
```

## 🎯 Run The Tests
The tests use made-up data, so they need no accounts or keys. The browser tests need Chromium, which has to be downloaded once.
```bash
bunx playwright install chromium

bun run test          # Database functions and helpers, in a few seconds
bun run test:browser  # The real components in a real browser
bun run check         # Everything, along with lint and types
```

Use `bun run test`, not `bun test`, which starts Bun's own test runner instead. Database tests are in `convex/document.test.ts` and the rest are in `tests`. GitHub runs all of them on every pull request and every push to `master`. `bun run build` starts with `bun run test`, so Vercel won't deploy if one of those fails.

## 🎯 Tell Me You Face Any Problem During The Development & Production Into My Email From This [Profile](https://github.com/psykat1116) Or Tell Me In Issue Section. Tell Me You Want To Suggest Any Update. 
