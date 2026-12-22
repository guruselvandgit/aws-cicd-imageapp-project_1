# Image Publisher – AWS Three-Tier Application on Kubernetes

A three-tier Image Publisher application deployed on AWS using EC2, Docker, Kubernetes (kubeadm), and Jenkins CI/CD.

The project demonstrates how to build and deploy a containerized application using an automated CI/CD pipeline, while keeping Kubernetes workloads inside private AWS subnets and exposing the frontend through an Application Load Balancer.

## Architecture

![Image Publisher AWS Kubernetes Architecture](./image-publisher-readme-architecture.png)

## Project Overview

The application consists of three tiers:

- **Frontend:** User interface for uploading and viewing images.
- **Backend:** Node.js and Express API that handles image uploads and application requests.
- **Database:** MongoDB stores image metadata, while uploaded image files are stored using persistent storage.

The application runs on a self-managed Kubernetes cluster created using kubeadm on AWS EC2 instances.

## Technologies Used

| Category | Technologies |
|---|---|
| Cloud | AWS |
| Infrastructure | VPC, EC2, Subnets, Internet Gateway, NAT Gateway |
| Networking | Application Load Balancer, Security Groups |
| Operating System | Amazon Linux 2023 |
| Version Control | Git, GitHub |
| CI/CD | Jenkins, Poll SCM |
| Containerization | Docker, Docker Hub |
| Orchestration | Kubernetes, kubeadm, Calico |
| Backend | Node.js, Express.js |
| Database | MongoDB |
| Storage | Kubernetes PV and PVC |

## AWS Infrastructure

The infrastructure is deployed inside a custom AWS VPC.

**Public Subnets**
- Bastion EC2 instance hosting Jenkins.
- Internet Gateway for public connectivity.
- Application Load Balancer for frontend access.
- NAT Gateway for outbound internet connectivity from private subnets.

**Private Subnets**
- Kubernetes control plane EC2 instance.
- Worker Node 1 – frontend workload.
- Worker Node 2 – backend and MongoDB workloads.

### Network and Security

Security Groups control communication between the infrastructure components.

- Jenkins access through port 8080 is restricted.
- SSH access to private Kubernetes instances is permitted from the Bastion security group.
- ALB accepts HTTP traffic on port 80.
- Worker Node 1 allows NodePort traffic from the ALB security group.
- Kubernetes nodes communicate using the required cluster networking rules.
- Backend and MongoDB services are not directly exposed to the internet.

## CI/CD Pipeline

Jenkins automates the application deployment process using a Jenkins Pipeline.

**Pipeline workflow:**

1. Developer pushes application changes to GitHub.
2. Jenkins checks the repository using Poll SCM.
3. Jenkins clones the latest source code.
4. Docker images are built for the frontend and backend.
5. Images are tagged using the Jenkins build number.
6. Images are pushed to Docker Hub.
7. Jenkins connects to the private Kubernetes control plane through SSH.
8. Kubernetes deployment manifests are copied and applied.
9. Kubernetes updates the application workloads.
10. Jenkins checks the rollout status.

### Docker Images

The application images are published to Docker Hub:

- `guruselvandocker/image-frontend:<BUILD_NUMBER>`
- `guruselvandocker/image-backend:<BUILD_NUMBER>`

### Jenkins Configuration

The pipeline uses Jenkins credentials for:

- GitHub repository access.
- Docker Hub authentication.
- SSH access to the private Kubernetes control plane.

Poll SCM is configured to periodically check the GitHub repository for changes and trigger the pipeline when changes are detected.

## Kubernetes Deployment

The Kubernetes cluster is created using kubeadm on EC2 instances.

| Node | Responsibility |
|---|---|
| Control Plane | Cluster management and deployment |
| Worker Node 1 | Frontend Pod |
| Worker Node 2 | Backend Pod and MongoDB Pod |

### Kubernetes Services

| Component | Service Type | Port |
|---|---|---:|
| Frontend | NodePort | 30080 |
| Backend | ClusterIP | 5000 |
| MongoDB | ClusterIP | 27017 |

### Application Traffic Flow

**User → ALB DNS → ALB Listener (HTTP 80) → Target Group → Worker Node 1 (NodePort 30080) → Frontend Pod**

The frontend communicates with the backend through its internal Kubernetes service. The backend communicates with MongoDB using the internal service name `mongodb`.

## Persistent Storage

Kubernetes Persistent Volume and Persistent Volume Claim are configured for MongoDB and uploaded image files.

- Persistent Volume: `mongo-pv`
- Persistent Volume Claim: `mongo-pvc`
- Capacity: 2 GiB
- Access Mode: ReadWriteOnce
- Storage configuration: HostPath

The storage uses separate subdirectories for MongoDB data and uploaded files.

**Note:** This project uses HostPath storage on Worker Node 2 as a practical learning implementation. It is node-dependent and is not a production-grade shared storage solution.

## Repository Structure

```text
image-publisher-app/
│
├── backend/
│   ├── Dockerfile
│   └── application source files
│
├── frontend/
│   ├── Dockerfile
│   └── application source files
│
├── k8s/
│   ├── backend.yaml
│   ├── frontend.yaml
│   └── pv-pvc.yaml
│
├── docker-compose.yml
├── Jenkinsfile
├── image-publisher-readme-architecture.png
└── README.md
```

## Deployment and Verification

Useful commands for checking the Kubernetes deployment:

```bash
# Check cluster nodes
kubectl get nodes

# Check application pods
kubectl get pods -o wide

# Check Kubernetes services
kubectl get services

# Check persistent volumes
kubectl get pv

# Check persistent volume claims
kubectl get pvc

# Check frontend rollout
kubectl rollout status deployment/frontend

# Check backend rollout
kubectl rollout status deployment/backend
```

## Project Highlights

- Designed a three-tier application architecture on AWS.
- Created a custom VPC with public and private subnet separation.
- Deployed a self-managed Kubernetes cluster using kubeadm.
- Containerized frontend and backend services using Docker.
- Published versioned Docker images to Docker Hub.
- Configured Jenkins CI/CD with GitHub Poll SCM.
- Implemented SSH-based deployment from Jenkins to a private Kubernetes control plane.
- Exposed the frontend using an AWS Application Load Balancer.
- Configured internal Kubernetes services for backend and MongoDB.
- Implemented persistent storage using Kubernetes PV and PVC.

## Project Outcome

Successfully deployed a containerized three-tier Image Publisher application on AWS EC2 using Kubernetes and Jenkins CI/CD.

The project demonstrates practical experience with cloud infrastructure, private networking, containerization, Kubernetes orchestration, persistent storage, and automated application deployment.

---

**Repository:** [Image Publisher Application – GitHub](https://github.com/guruselvandgit/image-publisher-app.git)

**Docker Hub:** [guruselvandocker](https://hub.docker.com/u/guruselvandocker)
