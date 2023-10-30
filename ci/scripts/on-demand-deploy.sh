#!/usr/bin/env bash

set -euo pipefail


# catch exit 1 (which is a special case in grep meaning 'no matches') so that we can use pipefail
_grep() { grep "$@" || test $? = 1; }
aws eks \
 --region ${AWS_REGION} \
   update-kubeconfig --name ${CLUSTER_NAME}

aws ecr get-login-password \
     --region ap-south-1 | helm registry login \
     --username AWS \
     --password-stdin 999499138329.dkr.ecr.ap-south-1.amazonaws.com

# Check if namespace exists and create it if it doesn't.

KUBE_NAMESPACE_EXISTS=$(kubectl get namespaces | _grep ^${DEPLOY_NAMESPACE} )
if [ -z "${KUBE_NAMESPACE_EXISTS}" ]; then
    echo "The environment ${DEPLOY_NAMESPACE} does not exists. Please Create Environment from k8s-deployment..."
    exit 0
fi

echo "deploying next-deimos .."
helm pull  ${HELM_REPOSITORY}/next-deimos
tar -xvf next-deimos-0.1.0.tgz
helm upgrade -i next-deimos ${HELM_REPOSITORY}/next-deimos  -n ${DEPLOY_NAMESPACE} -f next-deimos/config/ondemand-values.yaml  --set image.repository="999499138329.dkr.ecr.us-east-1.amazonaws.com/headout/next-deimos" --set image.tag=${NEXT_DEIMOS_V} \
  --set environmentVariables.NEXT_PUBLIC_API_BASE_URL=https://${DEPLOY_NAMESPACE}.test-headout.com \
  --set environmentVariables.NEXT_PUBLIC_API_BASE_URL_INTERNAL=http://calipso.${DEPLOY_NAMESPACE}.svc.cluster.local \
  --set environmentVariables.NEXT_PUBLIC_API_CDN_BASE_URL=https://${DEPLOY_NAMESPACE}.api.test-headout.com \
  --set environmentVariables.NEXT_PUBLIC_BASE_HOST=${DEPLOY_NAMESPACE}.test-headout.com \
  --set environmentVariables.NEXT_PUBLIC_BASE_URL=https://${DEPLOY_NAMESPACE}.test-headout.com \
  --set environmentVariables.NEXT_PUBLIC_NODE_ENV=ondemand \
  --set environmentVariables.NEXT_PUBLIC_HEADOUT_ROOT_DOMAIN=headout.com \
  --set environmentVariables.NEXT_PUBLIC_GOOGLE_PLACES_API_KEY=AIzaSyDmOJgfEgxQ_YCs6kkyrkaowzbf86AwnDU \

   echo "Next-Deimos Deployed in ${DEPLOY_NAMESPACE}"