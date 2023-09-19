#!/bin/sh
if [ "$NEXT_PUBLIC_NODE_ENV" != "ondemand" ]; then
  exec npm run -s start
else
  exec npm run -s ode-start
fi