#!/bin/bash

set -e

ENVIRONMENT=${1:-dev}
REVISION=${2:-0}

echo "🔄 Rolling back deployment in $ENVIRONMENT environment..."

if [ "$ENVIRONMENT" != "dev" ] && [ "$ENVIRONMENT" != "staging" ] && [ "$ENVIRONMENT" != "production" ]; then
    echo "❌ Invalid environment. Use: dev, staging, or production"
    exit 1
fi

if ! command -v kubectl &> /dev/null; then
    echo "❌ kubectl is not installed"
    exit 1
fi

echo "📋 Current deployment history:"
kubectl rollout history deployment/sample-app -n $ENVIRONMENT

if [ "$REVISION" -eq 0 ]; then
    echo "🔄 Rolling back to previous revision..."
    kubectl rollout undo deployment/sample-app -n $ENVIRONMENT
else
    echo "🔄 Rolling back to revision $REVISION..."
    kubectl rollout undo deployment/sample-app -n $ENVIRONMENT --to-revision=$REVISION
fi

echo "⏳ Waiting for rollback to complete..."
kubectl rollout status deployment/sample-app -n $ENVIRONMENT --timeout=5m

echo "✅ Rollback successful!"
echo ""
echo "📊 Current deployment status:"
kubectl get pods -n $ENVIRONMENT -l app=sample-app
echo ""
echo "📝 Deployment description:"
kubectl describe deployment sample-app -n $ENVIRONMENT | grep -A 5 "Image:"
