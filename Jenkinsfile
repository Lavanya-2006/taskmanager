pipeline {
    agent {
        label 'linux-docker'
    }

    options {
        skipDefaultCheckout(true)
        timestamps()
        disableConcurrentBuilds()
    }

    environment {
        REGISTRY = 'ghcr.io'
        IMAGE_NAMESPACE = 'lavanya-2006'
    }

    stages {
        stage('Source checkout') {
            steps {
                checkout scm
            }
        }

        stage('Dependency installation') {
            steps {
                dir('backend') {
                    sh 'npm ci'
                }
                dir('frontend') {
                    sh 'npm ci'
                }
            }
        }

        stage('Code quality') {
            steps {
                sh 'frontend/node_modules/.bin/oxlint --config frontend/.oxlintrc.json backend/src backend/tests'
                dir('frontend') {
                    sh 'npm run lint'
                }
            }
        }

        stage('Backend tests') {
            steps {
                dir('backend') {
                    sh 'npm test'
                }
            }
        }

        stage('Frontend tests') {
            steps {
                dir('frontend') {
                    sh 'npm test'
                }
            }
        }

        stage('Application build') {
            steps {
                dir('frontend') {
                    sh 'npm run build'
                }
            }
        }

        stage('Docker image build and tag') {
            steps {
                script {
                    def commitSha = sh(
                        script: 'git rev-parse --verify HEAD',
                        returnStdout: true
                    ).trim()
                    env.IMAGE_TAG = "${commitSha}-${env.BUILD_NUMBER}"
                }
                sh '''
                    docker build \
                        --file backend/Dockerfile \
                        --tag "$REGISTRY/$IMAGE_NAMESPACE/taskflow-api:$IMAGE_TAG" \
                        backend
                    docker build \
                        --file frontend/Dockerfile \
                        --tag "$REGISTRY/$IMAGE_NAMESPACE/taskflow-frontend:$IMAGE_TAG" \
                        frontend
                '''
            }
        }

        stage('Docker image push') {
            when {
                branch 'main'
            }
            steps {
                withCredentials([
                    usernamePassword(
                        credentialsId: 'ghcr-push',
                        usernameVariable: 'GHCR_USERNAME',
                        passwordVariable: 'GHCR_TOKEN'
                    )
                ]) {
                    sh '''
                        set +x
                        printf '%s' "$GHCR_TOKEN" | docker login "$REGISTRY" \
                            --username "$GHCR_USERNAME" \
                            --password-stdin
                        trap 'docker logout "$REGISTRY" >/dev/null 2>&1 || true' EXIT
                        docker push "$REGISTRY/$IMAGE_NAMESPACE/taskflow-api:$IMAGE_TAG"
                        docker push "$REGISTRY/$IMAGE_NAMESPACE/taskflow-frontend:$IMAGE_TAG"
                    '''
                }
            }
        }
    }
}
