# Sourced by start.sh after database migration. The runtime may manage sandboxes,
# but with a project token it cannot manage the app or database environment.
configure_railway_sandbox_auth() {
  local sandbox_environment=${RAKAZO_RAILWAY_SANDBOX_ENVIRONMENT_ID:-}
  local sandbox_token=${RAKAZO_RAILWAY_SANDBOX_TOKEN:-}
  if [[ -n "$sandbox_token" || -n "$sandbox_environment" ]]; then
    if [[ ! "$sandbox_token" =~ [^[:space:]] || ! "$sandbox_environment" =~ [^[:space:]] || -z "${RAILWAY_ENVIRONMENT_ID:-}" || "$sandbox_environment" == "$RAILWAY_ENVIRONMENT_ID" ]]; then
      printf '%s\n' 'A Railway sandbox project token and a separate sandbox environment ID are required' >&2
      return 1
    fi
    export RAILWAY_API_TOKEN="$sandbox_token"
    export RAILWAY_ENVIRONMENT_ID="$sandbox_environment"
    export RAILWAY_SANDBOX_AUTH_TYPE=project-token
    unset RAKAZO_RAILWAY_SANDBOX_TOKEN
  else
    export RAILWAY_ENVIRONMENT_ID
    RAILWAY_ENVIRONMENT_ID=$(node infra/railway/sandbox-environment.mjs) || return 1
    export RAILWAY_SANDBOX_AUTH_TYPE=bearer
  fi
}
