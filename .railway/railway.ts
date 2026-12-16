import {
  defineRailway,
  github,
  project,
  service,
} from "railway/iac"

const repo = github("alissoncruz/mercadon", { branch: "master" })

export default defineRailway(() => {
  // Shared pnpm workspace: keep repo root (no per-app rootDirectory).
  const backend = service("backend", {
    source: repo,
    build: {
      buildCommand: "pnpm --filter @dtc/backend run build",
      watchPatterns: ["/apps/backend/**"],
    },
    // start applies the store payment methods to the live region, then boots Medusa.
    // The Neon database was seeded with pp_system_default, which this config does not load.
    start: "pnpm --filter @dtc/backend start",
    healthcheck: "/health",
    healthcheckTimeout: 300,
    deploy: {
      sleepApplication: false,
      restartPolicyType: "ON_FAILURE",
    },
    env: {
      NODE_ENV: "production",
      HOST: "0.0.0.0",
      STORE_CITY: "Piripiri",
      STORE_PROVINCE: "br-pi",
      JWT_SECRET: { generator: "${{secret(64)}}", isSealed: true },
      COOKIE_SECRET: { generator: "${{secret(64)}}", isSealed: true },
      STORE_CORS: "https://${{storefront.RAILWAY_PUBLIC_DOMAIN}}",
      ADMIN_CORS: "https://${{backend.RAILWAY_PUBLIC_DOMAIN}}",
      AUTH_CORS:
        "https://${{backend.RAILWAY_PUBLIC_DOMAIN}},https://${{storefront.RAILWAY_PUBLIC_DOMAIN}}",
    },
  })

  const storefront = service("storefront", {
    source: repo,
    build: {
      buildCommand: "pnpm --filter @dtc/storefront run build",
      watchPatterns: ["/apps/storefront/**"],
    },
    start: "pnpm --filter @dtc/storefront start",
    healthcheck: "/",
    healthcheckTimeout: 300,
    deploy: {
      sleepApplication: false,
      restartPolicyType: "ON_FAILURE",
    },
    env: {
      NODE_ENV: "production",
      NEXT_PUBLIC_DEFAULT_REGION: "br",
      NEXT_PUBLIC_MEDUSA_BACKEND_URL: `https://${backend.env.RAILWAY_PUBLIC_DOMAIN}`,
      NEXT_PUBLIC_BASE_URL: "https://${{storefront.RAILWAY_PUBLIC_DOMAIN}}",
    },
  })

  return project("mercadon", {
    resources: [backend, storefront],
    variables: {
      ignore: [
        "RAILWAY_*",
        "backend/DATABASE_URL",
        "backend/NIXPACKS_NODE_VERSION",
        "storefront/NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY",
        "storefront/NIXPACKS_NODE_VERSION",
      ],
    },
  })
})
