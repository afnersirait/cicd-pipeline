# Troubleshooting Guide

## Common Issues and Solutions

### Jenkins Issues

#### Issue: Jenkins Pod Not Starting

**Symptoms**:
- Pod stuck in `Pending` or `CrashLoopBackOff` state
- Jenkins UI not accessible

**Solutions**:

1. Check pod status:
   ```bash
   kubectl get pods -n jenkins
   kubectl describe pod <jenkins-pod> -n jenkins
   ```

2. Check logs:
   ```bash
   kubectl logs <jenkins-pod> -n jenkins
   ```

3. Common fixes:
   - Insufficient resources: Increase resource limits
   - PVC issues: Check persistent volume claims
   - Image pull errors: Verify image name and credentials

#### Issue: Jenkins Pipeline Fails

**Symptoms**:
- Build fails with errors
- Timeout issues

**Solutions**:

1. Check Jenkins logs:
   ```bash
   kubectl logs -f <jenkins-pod> -n jenkins
   ```

2. Verify credentials:
   - Docker registry credentials
   - Kubernetes config
   - SonarQube token

3. Check agent pods:
   ```bash
   kubectl get pods -n jenkins -l jenkins=agent
   ```

### ArgoCD Issues

#### Issue: Application Out of Sync

**Symptoms**:
- ArgoCD shows application as `OutOfSync`
- Changes not being applied

**Solutions**:

1. Check application status:
   ```bash
   argocd app get <app-name>
   ```

2. View diff:
   ```bash
   argocd app diff <app-name>
   ```

3. Force sync:
   ```bash
   argocd app sync <app-name> --force
   ```

4. Check ArgoCD logs:
   ```bash
   kubectl logs -n argocd -l app.kubernetes.io/name=argocd-application-controller
   ```

#### Issue: ArgoCD Cannot Access Git Repository

**Symptoms**:
- `Failed to load live state` error
- Repository connection errors

**Solutions**:

1. Verify repository credentials:
   ```bash
   argocd repo list
   ```

2. Test repository connection:
   ```bash
   argocd repo add <repo-url> --username <user> --password <token>
   ```

3. Check network policies:
   ```bash
   kubectl get networkpolicies -n argocd
   ```

### Kubernetes Issues

#### Issue: Pods Crashing

**Symptoms**:
- Pods in `CrashLoopBackOff` state
- Application not accessible

**Solutions**:

1. Check pod logs:
   ```bash
   kubectl logs <pod-name> -n <namespace>
   kubectl logs <pod-name> -n <namespace> --previous
   ```

2. Describe pod:
   ```bash
   kubectl describe pod <pod-name> -n <namespace>
   ```

3. Common causes:
   - Application errors: Check application logs
   - Resource limits: Increase memory/CPU
   - Liveness probe failures: Adjust probe settings
   - Missing dependencies: Check database/cache connectivity

#### Issue: Service Not Accessible

**Symptoms**:
- Cannot reach application
- Connection timeout

**Solutions**:

1. Check service:
   ```bash
   kubectl get svc <service-name> -n <namespace>
   kubectl describe svc <service-name> -n <namespace>
   ```

2. Check endpoints:
   ```bash
   kubectl get endpoints <service-name> -n <namespace>
   ```

3. Test service internally:
   ```bash
   kubectl run -it --rm debug --image=busybox --restart=Never -- \
     wget -O- http://<service-name>.<namespace>.svc.cluster.local
   ```

4. Check ingress:
   ```bash
   kubectl get ingress -n <namespace>
   kubectl describe ingress <ingress-name> -n <namespace>
   ```

#### Issue: Image Pull Errors

**Symptoms**:
- `ImagePullBackOff` or `ErrImagePull` status
- Pods not starting

**Solutions**:

1. Check image name:
   ```bash
   kubectl describe pod <pod-name> -n <namespace> | grep Image
   ```

2. Verify image exists:
   ```bash
   docker pull <image-name>:<tag>
   ```

3. Check image pull secrets:
   ```bash
   kubectl get secrets -n <namespace>
   ```

4. Create secret if missing:
   ```bash
   kubectl create secret docker-registry regcred \
     --docker-server=docker.io \
     --docker-username=<username> \
     --docker-password=<password> \
     -n <namespace>
   ```

### Networking Issues

#### Issue: Pod-to-Pod Communication Fails

**Symptoms**:
- Services cannot communicate
- Connection refused errors

**Solutions**:

1. Check network policies:
   ```bash
   kubectl get networkpolicies -n <namespace>
   kubectl describe networkpolicy <policy-name> -n <namespace>
   ```

2. Test connectivity:
   ```bash
   kubectl exec -it <pod-name> -n <namespace> -- ping <target-pod-ip>
   ```

3. Check DNS:
   ```bash
   kubectl exec -it <pod-name> -n <namespace> -- nslookup <service-name>
   ```

4. Verify CoreDNS:
   ```bash
   kubectl get pods -n kube-system -l k8s-app=kube-dns
   kubectl logs -n kube-system -l k8s-app=kube-dns
   ```

### Monitoring Issues

#### Issue: Metrics Not Showing in Grafana

**Symptoms**:
- Empty dashboards
- No data in Grafana

**Solutions**:

1. Check Prometheus targets:
   ```bash
   kubectl port-forward svc/prometheus -n monitoring 9090:9090
   # Open http://localhost:9090/targets
   ```

2. Verify ServiceMonitor:
   ```bash
   kubectl get servicemonitor -n <namespace>
   kubectl describe servicemonitor <name> -n <namespace>
   ```

3. Check pod annotations:
   ```bash
   kubectl get pod <pod-name> -n <namespace> -o yaml | grep prometheus
   ```

4. Verify Prometheus is scraping:
   ```bash
   kubectl logs -n monitoring -l app=prometheus
   ```

#### Issue: Logs Not Appearing in Kibana

**Symptoms**:
- No logs in Kibana
- Log aggregation not working

**Solutions**:

1. Check Fluentd/Filebeat pods:
   ```bash
   kubectl get pods -n logging
   kubectl logs -n logging <fluentd-pod>
   ```

2. Verify Elasticsearch:
   ```bash
   kubectl port-forward svc/elasticsearch -n logging 9200:9200
   curl http://localhost:9200/_cluster/health
   ```

3. Check index patterns in Kibana

### Performance Issues

#### Issue: High CPU/Memory Usage

**Symptoms**:
- Pods being OOMKilled
- Slow response times

**Solutions**:

1. Check resource usage:
   ```bash
   kubectl top pods -n <namespace>
   kubectl top nodes
   ```

2. Describe pod to see limits:
   ```bash
   kubectl describe pod <pod-name> -n <namespace>
   ```

3. Increase resources:
   ```yaml
   resources:
     requests:
       cpu: 500m
       memory: 512Mi
     limits:
       cpu: 1000m
       memory: 1Gi
   ```

4. Enable HPA if not already:
   ```bash
   kubectl get hpa -n <namespace>
   ```

#### Issue: Slow Deployment

**Symptoms**:
- Deployments taking too long
- Pods stuck in `Pending`

**Solutions**:

1. Check node resources:
   ```bash
   kubectl describe nodes
   ```

2. Check pending pods:
   ```bash
   kubectl get pods --field-selector=status.phase=Pending --all-namespaces
   ```

3. Enable cluster autoscaler

4. Optimize image size:
   - Use multi-stage builds
   - Remove unnecessary dependencies
   - Use alpine-based images

### Security Issues

#### Issue: Security Scan Failures

**Symptoms**:
- Pipeline fails on security scan
- High/Critical vulnerabilities found

**Solutions**:

1. Review scan results:
   ```bash
   trivy image <image-name>:<tag>
   ```

2. Update base image:
   ```dockerfile
   FROM node:18-alpine  # Use latest secure version
   ```

3. Update dependencies:
   ```bash
   npm audit fix
   ```

4. Suppress false positives (with justification):
   ```yaml
   # .trivyignore
   CVE-2023-XXXXX  # False positive - not applicable
   ```

#### Issue: RBAC Permission Denied

**Symptoms**:
- `Forbidden` errors
- Cannot access resources

**Solutions**:

1. Check current permissions:
   ```bash
   kubectl auth can-i <verb> <resource> --as=<user>
   ```

2. View role bindings:
   ```bash
   kubectl get rolebindings -n <namespace>
   kubectl describe rolebinding <name> -n <namespace>
   ```

3. Create necessary RBAC:
   ```yaml
   apiVersion: rbac.authorization.k8s.io/v1
   kind: RoleBinding
   metadata:
     name: <name>
   roleRef:
     apiGroup: rbac.authorization.k8s.io
     kind: Role
     name: <role-name>
   subjects:
   - kind: ServiceAccount
     name: <sa-name>
   ```

## Debugging Commands

### General Debugging

```bash
# Get all resources in namespace
kubectl get all -n <namespace>

# Get events
kubectl get events -n <namespace> --sort-by='.lastTimestamp'

# Describe resource
kubectl describe <resource-type> <resource-name> -n <namespace>

# Get logs
kubectl logs <pod-name> -n <namespace>
kubectl logs <pod-name> -n <namespace> --previous
kubectl logs <pod-name> -c <container-name> -n <namespace>

# Execute command in pod
kubectl exec -it <pod-name> -n <namespace> -- /bin/sh

# Port forward
kubectl port-forward <pod-name> <local-port>:<pod-port> -n <namespace>
```

### Network Debugging

```bash
# Test DNS
kubectl run -it --rm debug --image=busybox --restart=Never -- nslookup <service-name>

# Test connectivity
kubectl run -it --rm debug --image=nicolaka/netshoot --restart=Never -- curl <url>

# Check network policies
kubectl get networkpolicies --all-namespaces
```

### Resource Debugging

```bash
# Check resource usage
kubectl top pods -n <namespace>
kubectl top nodes

# Check resource quotas
kubectl get resourcequotas -n <namespace>

# Check limit ranges
kubectl get limitranges -n <namespace>
```

## Getting Help

1. **Check Logs**: Always start with logs
2. **Describe Resources**: Use `kubectl describe` for detailed info
3. **Check Events**: Events often contain useful error messages
4. **Community**: Ask in Kubernetes Slack or Stack Overflow
5. **Documentation**: Refer to official docs

## Emergency Procedures

### Complete System Failure

1. Check cluster health:
   ```bash
   kubectl cluster-info
   kubectl get nodes
   ```

2. Check critical namespaces:
   ```bash
   kubectl get pods -n kube-system
   kubectl get pods -n argocd
   kubectl get pods -n jenkins
   ```

3. Restore from backup if needed

### Data Loss

1. Stop all writes
2. Assess damage
3. Restore from latest backup
4. Verify data integrity
5. Resume operations

### Security Breach

1. Isolate affected components
2. Review audit logs
3. Rotate all credentials
4. Patch vulnerabilities
5. Conduct post-mortem
