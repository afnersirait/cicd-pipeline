# Deployment Guide

## Prerequisites

Before deploying, ensure you have:

- Kubernetes cluster (v1.24+)
- kubectl configured
- Helm 3.x installed
- Docker installed
- Git installed
- ArgoCD CLI (optional)

## Quick Start

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/cicd-pipeline.git
cd cicd-pipeline
```

### 2. Run Setup Script

```bash
chmod +x scripts/setup.sh
./scripts/setup.sh kind  # or 'gke', 'eks', 'aks'
```

This will:
- Create a Kubernetes cluster (if using kind)
- Install ArgoCD
- Install Jenkins
- Install monitoring stack
- Install ingress controller

### 3. Deploy Sample Application

```bash
kubectl apply -f argocd/applications/sample-app.yaml
```

## Manual Deployment

### Step 1: Install ArgoCD

```bash
kubectl create namespace argocd
kubectl apply -n argocd -f https://raw.githubusercontent.com/argoproj/argo-cd/stable/manifests/install.yaml

# Wait for ArgoCD to be ready
kubectl wait --for=condition=available --timeout=300s deployment/argocd-server -n argocd

# Get admin password
kubectl -n argocd get secret argocd-initial-admin-secret -o jsonpath="{.data.password}" | base64 -d
```

### Step 2: Access ArgoCD UI

```bash
kubectl port-forward svc/argocd-server -n argocd 8080:443
```

Open https://localhost:8080 and login with:
- Username: `admin`
- Password: (from previous step)

### Step 3: Install Jenkins

```bash
helm repo add jenkins https://charts.jenkins.io
helm repo update

kubectl create namespace jenkins
helm install jenkins jenkins/jenkins -f jenkins/values.yaml -n jenkins

# Get admin password
kubectl exec --namespace jenkins -it svc/jenkins -c jenkins -- /bin/cat /run/secrets/additional/chart-admin-password
```

### Step 4: Configure Jenkins

1. Access Jenkins UI:
   ```bash
   kubectl port-forward svc/jenkins -n jenkins 8081:8080
   ```

2. Open http://localhost:8081

3. Configure credentials:
   - Docker Hub credentials
   - Kubernetes config
   - SonarQube token
   - Slack webhook

4. Create pipeline jobs using Jenkinsfiles

### Step 5: Deploy Application

#### Using ArgoCD

```bash
kubectl apply -f argocd/applications/sample-app.yaml
```

#### Using Helm

```bash
helm install sample-app ./kubernetes/helm/sample-app \
  --namespace production \
  --create-namespace \
  --set image.tag=v1.0.0
```

#### Using Kustomize

```bash
kubectl apply -k kubernetes/overlays/production
```

### Step 6: Verify Deployment

```bash
# Check pods
kubectl get pods -n production

# Check services
kubectl get svc -n production

# Check ingress
kubectl get ingress -n production

# View logs
kubectl logs -f -n production -l app=sample-app
```

## Environment-Specific Deployments

### Development

```bash
./scripts/deploy.sh dev latest
```

### Staging

```bash
./scripts/deploy.sh staging v1.0.0-rc1
```

### Production

```bash
./scripts/deploy.sh production v1.0.0
```

## Deployment Strategies

### Rolling Update (Default)

```yaml
strategy:
  type: RollingUpdate
  rollingUpdate:
    maxSurge: 1
    maxUnavailable: 0
```

### Blue-Green Deployment

1. Deploy new version (green):
   ```bash
   kubectl apply -f kubernetes/overlays/production/deployment-green.yaml
   ```

2. Test green deployment

3. Switch traffic:
   ```bash
   kubectl patch service sample-app -p '{"spec":{"selector":{"version":"green"}}}'
   ```

4. Remove old version (blue):
   ```bash
   kubectl delete deployment sample-app-blue
   ```

### Canary Deployment

1. Deploy canary with 10% traffic:
   ```bash
   kubectl apply -f kubernetes/overlays/production/deployment-canary.yaml
   ```

2. Monitor metrics

3. Gradually increase traffic

4. Promote or rollback based on metrics

## Rollback Procedures

### Automatic Rollback

ArgoCD automatically rolls back on health check failures when configured:

```yaml
syncPolicy:
  automated:
    selfHeal: true
```

### Manual Rollback

#### Using kubectl

```bash
# View rollout history
kubectl rollout history deployment/sample-app -n production

# Rollback to previous version
kubectl rollout undo deployment/sample-app -n production

# Rollback to specific revision
kubectl rollout undo deployment/sample-app -n production --to-revision=3
```

#### Using ArgoCD

```bash
# List application history
argocd app history sample-app

# Rollback to previous version
argocd app rollback sample-app

# Rollback to specific revision
argocd app rollback sample-app 5
```

#### Using Script

```bash
./scripts/rollback.sh production 3
```

## Monitoring Deployment

### Check Deployment Status

```bash
kubectl rollout status deployment/sample-app -n production
```

### View Metrics

```bash
# Port forward Grafana
kubectl port-forward svc/prometheus-grafana -n monitoring 3000:80

# Open http://localhost:3000
```

### View Logs

```bash
# Port forward Kibana
kubectl port-forward svc/kibana -n logging 5601:5601

# Open http://localhost:5601
```

## Troubleshooting

### Pods Not Starting

```bash
# Describe pod
kubectl describe pod <pod-name> -n production

# Check events
kubectl get events -n production --sort-by='.lastTimestamp'

# Check logs
kubectl logs <pod-name> -n production
```

### Image Pull Errors

```bash
# Check image pull secrets
kubectl get secrets -n production

# Create docker registry secret
kubectl create secret docker-registry regcred \
  --docker-server=docker.io \
  --docker-username=<username> \
  --docker-password=<password> \
  -n production
```

### Service Not Accessible

```bash
# Check service
kubectl get svc sample-app -n production

# Check endpoints
kubectl get endpoints sample-app -n production

# Test service internally
kubectl run -it --rm debug --image=busybox --restart=Never -- wget -O- http://sample-app.production.svc.cluster.local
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

## Security Considerations

1. **Secrets Management**:
   - Use external secrets operator
   - Integrate with HashiCorp Vault
   - Encrypt secrets at rest

2. **Network Policies**:
   - Apply network policies to restrict traffic
   - Use service mesh for mTLS

3. **RBAC**:
   - Configure proper RBAC rules
   - Use service accounts with minimal permissions

4. **Image Security**:
   - Scan images before deployment
   - Use signed images
   - Implement admission controllers

## Performance Optimization

1. **Resource Limits**:
   - Set appropriate resource requests/limits
   - Use VPA for optimization

2. **Auto-scaling**:
   - Configure HPA based on metrics
   - Enable cluster autoscaler

3. **Caching**:
   - Implement Redis for caching
   - Use CDN for static assets

## Backup and Recovery

### Backup Kubernetes Resources

```bash
# Backup all resources in namespace
kubectl get all -n production -o yaml > backup-production.yaml

# Backup using Velero
velero backup create production-backup --include-namespaces production
```

### Restore from Backup

```bash
# Restore from YAML
kubectl apply -f backup-production.yaml

# Restore using Velero
velero restore create --from-backup production-backup
```

## Maintenance Windows

Schedule maintenance during low-traffic periods:

1. Notify users
2. Scale down non-critical services
3. Perform updates
4. Run smoke tests
5. Scale up services
6. Monitor for issues

## Post-Deployment Checklist

- [ ] All pods are running
- [ ] Health checks passing
- [ ] Metrics being collected
- [ ] Logs being aggregated
- [ ] Alerts configured
- [ ] Documentation updated
- [ ] Team notified
- [ ] Smoke tests passed
