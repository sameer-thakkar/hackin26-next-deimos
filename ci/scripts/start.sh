#!/bin/sh
if [ "$NEXT_PUBLIC_NODE_ENV" == "ondemand" ]  && [ ! -z $DEPLOY_NAMESPACE ]; then
  exec npm run -s ode-start
else
  exec npm run -s start
fi