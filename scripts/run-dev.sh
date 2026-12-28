#!/usr/bin/env bash
set -Eeuo pipefail

repo_root="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
backend_dir="$repo_root/backend"
frontend_dir="$repo_root/frontend"
app_config="$backend_dir/src/main/resources/application.yml"
template="$backend_dir/src/main/resources/application.template.yml"

for command_name in java mvn node npm; do
  if ! command -v "$command_name" >/dev/null 2>&1; then
    printf 'Required command not found: %s\n' "$command_name" >&2
    exit 1
  fi
done

if [[ ! -f "$app_config" ]]; then
  cp "$template" "$app_config"
  printf 'Created backend application.yml from the template. Configure PostgreSQL and the JWT secret before running.\n' >&2
  exit 1
fi

if [[ ! -d "$frontend_dir/node_modules" ]]; then
  printf 'Installing frontend dependencies...\n'
  (cd "$frontend_dir" && npm install)
fi

backend_pid=''
frontend_pid=''
stop_children() {
  [[ -z "$backend_pid" ]] || kill "$backend_pid" 2>/dev/null || true
  [[ -z "$frontend_pid" ]] || kill "$frontend_pid" 2>/dev/null || true
}
trap stop_children INT TERM EXIT

printf 'Starting backend at http://localhost:8080 and frontend at http://localhost:3000\n'
printf 'Press Ctrl+C to stop both. Service output is shown below.\n\n'
(cd "$backend_dir" && exec mvn spring-boot:run) &
backend_pid=$!
(cd "$frontend_dir" && exec npm run dev) &
frontend_pid=$!

set +e
wait -n "$backend_pid" "$frontend_pid"
status=$?
set -e
stop_children
wait 2>/dev/null || true
trap - INT TERM EXIT
exit "$status"
