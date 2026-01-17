# Enterprise CI/CD Pipeline with GitOps

[![CI/CD Pipeline](https://img.shields.io/badge/CI%2FCD-Jenkins-red)](https://jenkins.io)
[![GitOps](https://img.shields.io/badge/GitOps-ArgoCD-orange)](https://argoproj.github.io/cd/)
[![Container](https://img.shields.io/badge/Container-Docker-blue)](https://docker.com)
[![Orchestration](https://img.shields.io/badge/Orchestration-Kubernetes-326CE5)](https://kubernetes.io)
[![GitHub Actions](https://img.shields.io/badge/GitHub-Actions-2088FF)](https://github.com/features/actions)

A production-ready, enterprise-level CI/CD pipeline implementation demonstrating modern DevOps practices with GitOps methodology, automated testing, security scanning, container builds, and deployment with rollback capabilities.

## 🏗️ Architecture Overview

This project implements a complete CI/CD pipeline using industry-standard tools:

```
┌─────────────┐     ┌──────────────┐     ┌─────────────┐     ┌──────────────┐
│   GitHub    │────▶│GitHub Actions│────▶│   Jenkins   │────▶│   ArgoCD     │
│ Repository  │     │  (CI Tests)  │     │  (Build)    │     │  (GitOps)    │
└─────────────┘     └──────────────┘     └─────────────┘     └──────────────┘
                            │                    │                    │
                            ▼                    ▼                    ▼
                    ┌──────────────┐     ┌─────────────┐     ┌──────────────┐
                    │   Security   │     │   Docker    │     │  Kubernetes  │
                    │   Scanning   │     │   Registry  │     │   Cluster    │
                    └──────────────┘     └─────────────┘     └──────────────┘
```

## 🚀 Features

### CI/CD Pipeline
- **Multi-stage Jenkins Pipeline**: Declarative pipeline with parallel execution
- **GitHub Actions Integration**: Automated PR checks, linting, and testing
- **GitOps with ArgoCD**: Declarative deployment and automatic synchronization
- **Automated Rollback**: Health checks and automatic rollback on failures

### Security & Quality
- **Container Scanning**: Trivy for vulnerability detection
- **SAST**: SonarQube integration for code quality
- **Dependency Scanning**: Automated dependency vulnerability checks
- **Secret Management**: HashiCorp Vault integration
- **Policy Enforcement**: OPA (Open Policy Agent) for compliance

### Container & Orchestration
- **Multi-stage Docker Builds**: Optimized container images
- **Kubernetes Deployments**: Production-ready manifests
- **Helm Charts**: Templated deployments with values management
- **Service Mesh**: Istio integration for traffic management
- **Auto-scaling**: HPA and VPA configurations

### Monitoring & Observability
- **Prometheus**: Metrics collection and alerting
- **Grafana**: Dashboards and visualization
- **ELK Stack**: Centralized logging
- **Jaeger**: Distributed tracing
- **Slack/Email Notifications**: Pipeline status alerts

## 📋 Prerequisites

- **Kubernetes Cluster**: v1.24+ (EKS, GKE, AKS, or local with kind/minikube)
- **Jenkins**: v2.400+ with required plugins
- **ArgoCD**: v2.8+
- **Docker**: v20.10+
- **Helm**: v3.12+
- **kubectl**: v1.24+
- **Git**: v2.30+

## 🛠️ Quick Start

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/cicd-pipeline.git
cd cicd-pipeline
```

### 2. Set Up Infrastructure

```bash
# Create Kubernetes cluster (if using kind)
kind create cluster --config infrastructure/kind/cluster-config.yaml

# Install ArgoCD
kubectl create namespace argocd
kubectl apply -n argocd -f https://raw.githubusercontent.com/argoproj/argo-cd/stable/manifests/install.yaml

# Install ArgoCD CLI
brew install argocd  # macOS
# or
curl -sSL -o argocd-linux-amd64 https://github.com/argoproj/argo-cd/releases/latest/download/argocd-linux-amd64
sudo install -m 555 argocd-linux-amd64 /usr/local/bin/argocd

# Access ArgoCD UI
kubectl port-forward svc/argocd-server -n argocd 8080:443

# Get initial admin password
argocd admin initial-password -n argocd
```

### 3. Configure Jenkins

```bash
# Deploy Jenkins using Helm
helm repo add jenkins https://charts.jenkins.io
helm repo update
helm install jenkins jenkins/jenkins -f jenkins/values.yaml -n jenkins --create-namespace

# Get Jenkins admin password
kubectl exec --namespace jenkins -it svc/jenkins -c jenkins -- /bin/cat /run/secrets/additional/chart-admin-password

# Port forward to access Jenkins
kubectl --namespace jenkins port-forward svc/jenkins 8081:8080
```

### 4. Deploy Sample Application

```bash
# Apply ArgoCD application
kubectl apply -f argocd/applications/sample-app.yaml

# Verify deployment
kubectl get applications -n argocd
argocd app get sample-app
```

### 5. Set Up GitHub Actions

1. Add repository secrets in GitHub:
   - `DOCKER_USERNAME`
   - `DOCKER_PASSWORD`
   - `KUBE_CONFIG`
   - `SONAR_TOKEN`

2. Push to trigger workflows:
```bash
git add .
git commit -m "Initial commit"
git push origin main
```

## 📁 Project Structure

```
cicd-pipeline/
├── .github/
│   └── workflows/              # GitHub Actions workflows
│       ├── ci.yml             # Continuous Integration
│       ├── security-scan.yml  # Security scanning
│       └── release.yml        # Release automation
├── app/                       # Sample application
│   ├── src/                   # Application source code
│   ├── tests/                 # Unit and integration tests
│   └── Dockerfile             # Multi-stage Docker build
├── jenkins/
│   ├── Jenkinsfile           # Declarative pipeline
│   ├── Jenkinsfile.deploy    # Deployment pipeline
│   ├── values.yaml           # Helm values for Jenkins
│   └── plugins.txt           # Required Jenkins plugins
├── argocd/
│   ├── applications/         # ArgoCD application definitions
│   ├── projects/             # ArgoCD projects
│   └── configs/              # ArgoCD configurations
├── kubernetes/
│   ├── base/                 # Base Kubernetes manifests
│   ├── overlays/             # Kustomize overlays
│   │   ├── dev/
│   │   ├── staging/
│   │   └── production/
│   └── helm/                 # Helm charts
│       └── sample-app/
├── infrastructure/
│   ├── terraform/            # Infrastructure as Code
│   ├── kind/                 # Local cluster configs
│   └── monitoring/           # Prometheus, Grafana configs
├── scripts/
│   ├── setup.sh             # Setup automation
│   ├── deploy.sh            # Deployment scripts
│   └── rollback.sh          # Rollback automation
├── docs/                    # Additional documentation
│   ├── ARCHITECTURE.md
│   ├── DEPLOYMENT.md
│   └── TROUBLESHOOTING.md
└── tests/
    ├── integration/         # Integration tests
    ├── e2e/                # End-to-end tests
    └── performance/        # Performance tests
```

## 🔄 CI/CD Workflow

### 1. Continuous Integration (GitHub Actions)

When code is pushed or PR is created:

1. **Linting & Code Quality**
   - ESLint/Pylint for code standards
   - SonarQube for code quality metrics
   
2. **Testing**
   - Unit tests with coverage reports
   - Integration tests
   - Security scanning (Trivy, Snyk)

3. **Build Validation**
   - Docker image build
   - Container scanning

### 2. Continuous Delivery (Jenkins)

On merge to main branch:

1. **Build Stage**
   - Checkout code
   - Run tests
   - Build Docker image
   - Tag with version

2. **Security Stage**
   - Container vulnerability scan
   - SAST analysis
   - Dependency check

3. **Publish Stage**
   - Push to container registry
   - Update Helm chart version
   - Create Git tag

4. **Deploy Stage**
   - Update GitOps repository
   - Trigger ArgoCD sync

### 3. Continuous Deployment (ArgoCD)

ArgoCD monitors Git repository:

1. **Sync Application**
   - Detect changes in Git
   - Apply Kubernetes manifests
   - Monitor health status

2. **Health Checks**
   - Readiness probes
   - Liveness probes
   - Custom health checks

3. **Rollback on Failure**
   - Automatic rollback if health checks fail
   - Manual rollback capability
   - Revision history

## 🔐 Security Features

### Container Security
- **Base Image Scanning**: Automated vulnerability detection
- **Runtime Security**: Falco for runtime threat detection
- **Image Signing**: Cosign for supply chain security
- **Registry Security**: Private registry with RBAC

### Kubernetes Security
- **Network Policies**: Restrict pod-to-pod communication
- **Pod Security Standards**: Enforce security contexts
- **RBAC**: Role-based access control
- **Secrets Management**: External secrets with Vault

### Pipeline Security
- **Credential Management**: Jenkins credentials store
- **Secret Scanning**: Detect hardcoded secrets
- **Signed Commits**: GPG signature verification
- **Audit Logging**: Complete audit trail

## 📊 Monitoring & Observability

### Metrics
```bash
# Access Prometheus
kubectl port-forward -n monitoring svc/prometheus 9090:9090

# Access Grafana
kubectl port-forward -n monitoring svc/grafana 3000:3000
```

### Logging
```bash
# Access Kibana
kubectl port-forward -n logging svc/kibana 5601:5601
```

### Tracing
```bash
# Access Jaeger UI
kubectl port-forward -n tracing svc/jaeger-query 16686:16686
```

## 🔧 Configuration

### Environment Variables

Create `.env` file:

```bash
# Docker Registry
DOCKER_REGISTRY=docker.io
DOCKER_USERNAME=your-username

# Kubernetes
KUBE_CONTEXT=your-cluster-context
KUBE_NAMESPACE=default

# ArgoCD
ARGOCD_SERVER=localhost:8080
ARGOCD_AUTH_TOKEN=your-token

# Jenkins
JENKINS_URL=http://localhost:8081
JENKINS_USER=admin

# Monitoring
SLACK_WEBHOOK_URL=https://hooks.slack.com/services/xxx
```

### Customization

Edit `kubernetes/helm/sample-app/values.yaml`:

```yaml
replicaCount: 3
image:
  repository: your-registry/your-app
  tag: latest
resources:
  limits:
    cpu: 500m
    memory: 512Mi
```

## 🧪 Testing

### Run Unit Tests
```bash
cd app
npm test  # or pytest for Python
```

### Run Integration Tests
```bash
./scripts/run-integration-tests.sh
```

### Run E2E Tests
```bash
cd tests/e2e
npm run test:e2e
```

### Performance Tests
```bash
cd tests/performance
k6 run load-test.js
```

## 📈 Scaling

### Horizontal Pod Autoscaler
```bash
kubectl apply -f kubernetes/base/hpa.yaml
```

### Vertical Pod Autoscaler
```bash
kubectl apply -f kubernetes/base/vpa.yaml
```

### Cluster Autoscaler
```bash
kubectl apply -f infrastructure/cluster-autoscaler.yaml
```

## 🔄 Rollback Procedures

### Manual Rollback with ArgoCD
```bash
# List application history
argocd app history sample-app

# Rollback to previous version
argocd app rollback sample-app <revision>
```

### Automated Rollback
Configured in `argocd/applications/sample-app.yaml`:
```yaml
spec:
  syncPolicy:
    automated:
      prune: true
      selfHeal: true
      allowEmpty: false
```

### Kubernetes Rollback
```bash
# Rollback deployment
kubectl rollout undo deployment/sample-app -n default

# Check rollout status
kubectl rollout status deployment/sample-app -n default
```

## 🐛 Troubleshooting

### Jenkins Pipeline Fails
```bash
# Check Jenkins logs
kubectl logs -n jenkins -l app.kubernetes.io/name=jenkins

# Access Jenkins console
kubectl exec -it -n jenkins <jenkins-pod> -- /bin/bash
```

### ArgoCD Sync Issues
```bash
# Check application status
argocd app get sample-app

# Force sync
argocd app sync sample-app --force

# Check ArgoCD logs
kubectl logs -n argocd -l app.kubernetes.io/name=argocd-server
```

### Container Issues
```bash
# Check pod status
kubectl get pods -n default

# View pod logs
kubectl logs <pod-name> -n default

# Describe pod
kubectl describe pod <pod-name> -n default
```

## 📚 Best Practices Implemented

1. **Infrastructure as Code**: All infrastructure defined in code
2. **GitOps**: Single source of truth in Git
3. **Immutable Infrastructure**: Container-based deployments
4. **Security First**: Multiple security scanning layers
5. **Observability**: Comprehensive monitoring and logging
6. **Automated Testing**: Multiple test levels
7. **Progressive Delivery**: Canary and blue-green deployments
8. **Disaster Recovery**: Backup and restore procedures
9. **Documentation**: Comprehensive inline and external docs
10. **Scalability**: Auto-scaling at multiple levels

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request


## Acknowledgments

- Jenkins Community
- ArgoCD Project
- Kubernetes Community
- CNCF Projects
- DevOps Community

## 📞 Support

For issues and questions:
- Create an issue in GitHub
- Check [Documentation](docs/)
- Review [Troubleshooting Guide](docs/TROUBLESHOOTING.md)

## 🗺️ Roadmap

- [ ] Multi-cluster deployment support
- [ ] Advanced canary deployment strategies
- [ ] Cost optimization automation
- [ ] ML-based anomaly detection
- [ ] Chaos engineering integration
- [ ] Service mesh advanced features

