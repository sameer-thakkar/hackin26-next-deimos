#!/usr/bin/env bash

set -e
GREEN='\033[38;5;2m'
RED='\033[38;5;1m'
RESET='\033[0m'
me=`basename "$0"`
repo=`dirname "$0"`/../..

cd $repo

function info() {
    echo -e "${GREEN} $me: $* ${RESET}"
}

function error() {
    echo -e "${RED} $me: $* ${RESET}"
}

TARGET_ENVFILE=".env.local"
DEFAULT_ENV="development"
env="$APP_ENV"

if [[ -z "$APP_ENV" ]]; then
    info "No \$APP_ENV provided, using default environment"
    env="$DEFAULT_ENV"
fi
info "Using environment '$env'"

envFile=".env.$env"
if ! [[ -e "$envFile" ]]; then
    error "$envFile not found!"
    exit 1
fi
info "Linking '$TARGET_ENVFILE' with '$envFile'"
ln -f "$envFile" "$TARGET_ENVFILE"
