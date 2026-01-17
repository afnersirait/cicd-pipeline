#!/bin/bash

set -e

echo "🚀 Setting up Enterprise CI/CD Pipeline..."

check_command() {
    if ! command -v $1 &> /dev/null; then
        echo "❌ $1 is not installed. Please install it first."
        exit 1
    fi
}

echo "📋 Checking prerequisites..."
check_command kubectl
check_command helm
check_command docker
check_command git

CLUSTER_TYPE=${1:-kind}

echo "🔧 Setting up Kubernetes cluster with $CLUSTER_TYPE..."

if [ "$CLUSTER_TYPE" == "kind" ]; then
    if ! command -v kind &> /dev/null; then
        echo "Installing kind..."
        curl -Lo ./kind https://kind.sigs.k8s.io/dl/v0.20.0/kind-linux-amd64
        chmod +x ./kind
        sudo mv ./kind /usr/local/bin/kind
    fi
    
    if kind get clusters | grep -q "cicd-cluster"; then
        echo "⚠️  Cluster already exists. Skipping creation."
    else
        echo "Creating kind cluster..."
        kind create cluster --name cicd-cluster --config infrastructure/kind/cluster-config.yaml
    fi
fi

echo "📦 Installing ArgoCD..."
kubectl create namespace argocd --dry-run=client -o yaml | kubectl apply -f -
kubectl apply -n argocd -f https://raw.githubusercontent.com/argoproj/argo-cd/stable/manifests/install.yaml

echo "⏳ Waiting for ArgoCD to be ready..."
kubectl wait --for=condition=available --timeout=300s deployment/argocd-server -n argocd

echo "🔑 Getting ArgoCD admin password..."
ARGOCD_PASSWORD=$(kubectl -n argocd get secret argocd-initial-admin-secret -o jsonpath="{.data.password}" | base64 -d)
echo "ArgoCD Admin Password: $ARGOCD_PASSWORD"

echo "📦 Installing Jenkins..."
helm repo add jenkins https://charts.jenkins.io
helm repo update
kubectl create namespace jenkins --dry-run=client -o yaml | kubectl apply -f -
helm upgrade --install jenkins jenkins/jenkins -f jenkins/values.yaml -n jenkins

echo "⏳ Waiting for Jenkins to be ready..."
kubectl wait --for=condition=available --timeout=300s deployment/jenkins -n jenkins

echo "🔑 Getting Jenkins admin password..."
JENKINS_PASSWORD=$(kubectl exec --namespace jenkins -it svc/jenkins -c jenkins -- /bin/cat /run/secrets/additional/chart-admin-password)
echo "Jenkins Admin Password: $JENKINS_PASSWORD"

echo "📦 Installing Prometheus & Grafana..."
kubectl create namespace monitoring --dry-run=client -o yaml | kubectl apply -f -
helm repo add prometheus-community https://prometheus-community.github.io/helm-charts
helm repo update
helm upgrade --install prometheus prometheus-community/kube-prometheus-stack -n monitoring

echo "📦 Installing Ingress NGINX..."
kubectl create namespace ingress-nginx --dry-run=client -o yaml | kubectl apply -f -
helm repo add ingress-nginx https://kubernetes.github.io/ingress-nginx
helm upgrade --install ingress-nginx ingress-nginx/ingress-nginx -n ingress-nginx

echo "✅ Setup complete!"
echo ""
echo "📝 Access Information:"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "ArgoCD UI:"
echo "  kubectl port-forward svc/argocd-server -n argocd 8080:443"
echo "  URL: https://localhost:8080"
echo "  Username: admin"
echo "  Password: $ARGOCD_PASSWORD"
echo ""
echo "Jenkins UI:"
echo "  kubectl port-forward svc/jenkins -n jenkins 8081:8080"
echo "  URL: http://localhost:8081"
echo "  Username: admin"
echo "  Password: $JENKINS_PASSWORD"
echo ""
echo "Grafana UI:"
echo "  kubectl port-forward svc/prometheus-grafana -n monitoring 3000:80"
echo "  URL: http://localhost:3000"
echo "  Username: admin"
echo "  Password: prom-operator"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "🎉 You can now deploy applications using:"
echo "  kubectl apply -f argocd/applications/sample-app.yaml"
