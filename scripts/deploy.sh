#!/bin/bash

set -e

ENVIRONMENT=${1:-dev}
IMAGE_TAG=${2:-latest}

echo "🚀 Deploying to $ENVIRONMENT environment..."
echo "📦 Image tag: $IMAGE_TAG"

if [ "$ENVIRONMENT" != "dev" ] && [ "$ENVIRONMENT" != "staging" ] && [ "$ENVIRONMENT" != "production" ]; then
    echo "❌ Invalid environment. Use: dev, staging, or production"
    exit 1
fi

echo "📋 Checking prerequisites..."
if ! command -v kubectl &> /dev/null; then
    echo "❌ kubectl is not installed"
    exit 1
fi

if ! command -v kustomize &> /dev/null; then
    echo "Installing kustomize..."
    curl -s "https://raw.githubusercontent.com/kubernetes-sigs/kustomize/master/hack/install_kustomize.sh" | bash
    sudo mv kustomize /usr/local/bin/
fi

echo "🔧 Creating namespace if not exists..."
kubectl create namespace $ENVIRONMENT --dry-run=client -o yaml | kubectl apply -f -

echo "📝 Building manifests with kustomize..."
cd kubernetes/overlays/$ENVIRONMENT
kustomize edit set image docker.io/yourorg/sample-app:$IMAGE_TAG
cd ../../..

echo "🚀 Applying manifests..."
kubectl apply -k kubernetes/overlays/$ENVIRONMENT

echo "⏳ Waiting for deployment to be ready..."
kubectl rollout status deployment/sample-app -n $ENVIRONMENT --timeout=5m

echo "✅ Deployment successful!"
echo ""
echo "📊 Deployment status:"
kubectl get pods -n $ENVIRONMENT -l app=sample-app
echo ""
echo "🌐 Service information:"
kubectl get svc -n $ENVIRONMENT -l app=sample-app
echo ""
echo "🔍 To view logs:"
echo "  kubectl logs -f -n $ENVIRONMENT -l app=sample-app"
