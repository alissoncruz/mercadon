#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"

if [[ -d /d/MercadON/tools/node-v22.23.5-win-x64 ]]; then
  export PATH="/d/MercadON/tools/node-v22.23.5-win-x64:${PATH}"
elif [[ -d /mnt/d/MercadON/tools/node-v22.23.5-win-x64 ]]; then
  export PATH="/mnt/d/MercadON/tools/node-v22.23.5-win-x64:${PATH}"
elif [[ -d /c/MercadON/tools/node-v22.23.5-win-x64 ]]; then
  export PATH="/c/MercadON/tools/node-v22.23.5-win-x64:${PATH}"
elif [[ -d /mnt/c/MercadON/tools/node-v22.23.5-win-x64 ]]; then
  export PATH="/mnt/c/MercadON/tools/node-v22.23.5-win-x64:${PATH}"
fi

if ! command -v node >/dev/null 2>&1; then
  echo "Node 22.23.4 ou mais novo não está no PATH." >&2
  exit 1
fi

IFS=. read -r major minor patch <<<"$(node -v | tr -d v)"
if (( major < 22 || (major == 22 && (minor < 23 || (minor == 23 && patch < 4))) )); then
  echo "Este projeto precisa do Node 22.23.4 ou mais novo. O atual é $(node -v)." >&2
  exit 1
fi

postgres_up() {
  (echo >/dev/tcp/127.0.0.1/5432) >/dev/null 2>&1
}

if ! postgres_up; then
  if ! command -v docker >/dev/null 2>&1; then
    if [[ -x "/c/Program Files/Docker/Docker/resources/bin/docker.exe" ]]; then
      export PATH="/c/Program Files/Docker/Docker/resources/bin:${PATH}"
    fi
  fi
  if ! command -v docker >/dev/null 2>&1; then
    echo "Postgres não está na porta 5432 e o Docker não foi encontrado." >&2
    exit 1
  fi
  if docker ps -a --format "{{.Names}}" | grep -qx "mercadon-db"; then
    docker start mercadon-db >/dev/null
  else
    docker run -d --name mercadon-db \
      -e POSTGRES_HOST_AUTH_METHOD=trust \
      -e POSTGRES_USER=postgres \
      -e POSTGRES_DB=mercadon \
      -p 5432:5432 \
      -v mercadon-pg:/var/lib/postgresql/data \
      postgres:16 >/dev/null
  fi
  ready=0
  for _ in $(seq 1 30); do
    if postgres_up; then
      ready=1
      break
    fi
    sleep 1
  done
  if (( ready == 0 )); then
    echo "Postgres não respondeu na porta 5432." >&2
    exit 1
  fi
fi

echo "Vitrine: http://localhost:8000/br"
echo "Admin:   http://localhost:9000/app"

if command -v pnpm >/dev/null 2>&1; then
  exec pnpm run dev
fi

exec corepack pnpm run dev
