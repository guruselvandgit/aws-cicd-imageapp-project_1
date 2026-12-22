
pipeline {
    agent any

    environment {
        DOCKER_USER   = 'guruselvandocker'
        TAG           = "${env.BUILD_NUMBER}"
        DEPLOY_SERVER = '10.0.11.114'
    }

    stages {

        stage('Clone GitHub') {
            steps {
                git branch: 'main',
                    credentialsId: 'github-creds',
                    url: 'https://github.com/guruselvandgit/aws-cicd-imageapp-project_1.git'
            }
        }

        stage('Build Docker Images') {
            steps {
                sh '''
                    docker build -t $DOCKER_USER/image-backend:$TAG backend/
                    docker build -t $DOCKER_USER/image-frontend:$TAG frontend/
                '''
            }
        }

        stage('Push Images to Docker Hub') {
            steps {
                withCredentials([
                    usernamePassword(
                        credentialsId: 'dockerhub-creds',
                        usernameVariable: 'U',
                        passwordVariable: 'P'
                    )
                ]) {
                    sh '''
                        set +x
                        echo "$P" | docker login -u "$U" --password-stdin

                        docker push $DOCKER_USER/image-backend:$TAG
                        docker push $DOCKER_USER/image-frontend:$TAG

                        docker logout
                    '''
                }
            }
        }

        stage('Update Kubernetes YAML') {
            steps {
                sh '''
                    sed -i "s|image: *$DOCKER_USER/image-backend:.*|image: $DOCKER_USER/image-backend:$TAG|" k8s/backend.yaml

                    sed -i "s|image: *$DOCKER_USER/image-frontend:.*|image: $DOCKER_USER/image-frontend:$TAG|" k8s/frontend.yaml
                '''
            }
        }

        stage('Copy YAML to Private Control Plane') {
            steps {
                sshagent(['ec2-deploy']) {
                    sh '''
                        scp -o StrictHostKeyChecking=no \
                            k8s/pv-pvc.yaml \
                            k8s/backend.yaml \
                            k8s/frontend.yaml \
                            ec2-user@$DEPLOY_SERVER:/home/ec2-user/
                    '''
                }
            }
        }

        stage('Deploy to Kubernetes') {
            steps {
                sshagent(['ec2-deploy']) {
                    sh '''
                        ssh -o StrictHostKeyChecking=no ec2-user@$DEPLOY_SERVER "
                            kubectl apply -f /home/ec2-user/pv-pvc.yaml &&
                            kubectl apply -f /home/ec2-user/backend.yaml &&
                            kubectl apply -f /home/ec2-user/frontend.yaml &&
                            kubectl rollout status deployment/mongodb --timeout=180s &&
                            kubectl rollout status deployment/backend --timeout=180s &&
                            kubectl rollout status deployment/frontend --timeout=180s &&
                            kubectl get pods -o wide
                        "
                    '''
                }
            }
        }
    }

    post {
        always {
            sh 'docker logout || true'
        }

        success {
            echo 'Image Publisher deployment completed successfully!'
        }

        failure {
            echo 'CI/CD pipeline failed. Check the Jenkins console output.'
        }
    }
}
