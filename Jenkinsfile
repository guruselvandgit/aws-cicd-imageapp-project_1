
pipeline {
    agent any

    environment {
        DOCKER_USER   = 'guruselvandocker'
        TAG           = "${env.BUILD_NUMBER}"
        DEPLOY_SERVER = '15.207.117.241'
    }

    stages {

        stage('Clone') {
            steps {
                git branch: 'main',
                    credentialsId: 'gitpasskey',
                    url: 'https://github.com/guruselvandgit/image-publisher-app.git'
            }
        }

        stage('Build images') {
            steps {
                sh '''
                    docker build -t $DOCKER_USER/image-backend:$TAG backend/
                    docker build -t $DOCKER_USER/image-frontend:$TAG frontend/
                '''
            }
        }

        stage('Push images') {
            steps {
                withCredentials([
                    usernamePassword(
                        credentialsId: 'dockerkeypass',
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

        stage('Update YAML and Copy') {
            steps {
                sh '''
                    sed -i "s|image: *$DOCKER_USER/image-backend:.*|image: $DOCKER_USER/image-backend:$TAG|" k8s/backend.yaml

                    sed -i "s|image: *$DOCKER_USER/image-frontend:.*|image: $DOCKER_USER/image-frontend:$TAG|" k8s/frontend.yaml
                '''

                sshagent(['ec2-deploy']) {
                    sh '''
                        scp -o StrictHostKeyChecking=no \
                            k8s/pv-pvc.yaml \
                            k8s/backend.yaml \
                            k8s/frontend.yaml \
                            ec2-user@$DEPLOY_SERVER:~/
                    '''
                }
            }
        }

        stage('Deploy') {
            steps {
                sshagent(['ec2-deploy']) {
                    sh '''
                        ssh -o StrictHostKeyChecking=no ec2-user@$DEPLOY_SERVER "
                            cd /home/ec2-user &&
                            kubectl apply -f pv-pvc.yaml &&
                            kubectl apply -f backend.yaml &&
                            kubectl apply -f frontend.yaml &&
                            kubectl rollout status deployment/backend --timeout=120s &&
                            kubectl rollout status deployment/frontend --timeout=120s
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
    }
}
