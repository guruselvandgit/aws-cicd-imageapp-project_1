# Image Publisher

Browser -> nginx (frontend) -> Express (backend) -> MongoDB

The frontend never uses an IP address. nginx forwards `/api` and `/uploads` to the service named `backend`.

## Build and push images (once)
    docker compose build
    docker compose push

## Run on any EC2 with Docker Compose
    docker compose up -d
Open `http://<EC2-IP>` (allow port 80 in the security group).

## Run on Kubernetes
    kubectl apply -f k8s/
Open `http://<EC2-IP>:30080` (allow port 30080 in the security group).
