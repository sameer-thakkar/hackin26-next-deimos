#!/bin/sh
if [ "$NEXT_PUBLIC_NODE_ENV" == "ondemand" ]  && [ ! -z $NEXT_PUBLIC_ODE_NAMESPACE ]; then
  exec npm run -s ode-start
else
  exec npm run -s start
fi