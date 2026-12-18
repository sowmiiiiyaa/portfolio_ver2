
pipeline {
    agent any

    options {
        skipDefaultCheckout(true)
        timestamps()
    }

    environment {
        DOCKER_IMAGE = 'sowmiiiiyaa/portfolio_ver2'
        DOCKER_CREDENTIALS = 'dockerhub-credentials'
    }

    stages {

        // Stage 1: Get source code from GitHub
        stage('Checkout') {
            steps {
                echo 'Checking out source code from GitHub...'
                checkout scm
            }
        }

        // Stage 2: Clean old dependencies and install
        stage('Install Dependencies') {
            steps {
                echo 'Cleaning old dependencies...'

                sh '''
                    docker run --rm \
                    -v "$WORKSPACE":/app:Z \
                    -w /app \
                    node:22-alpine \
                    sh -c "rm -rf node_modules"
                '''

                echo 'Installing dependencies using npm ci...'

                sh '''
                    docker run --rm \
                    --user "$(id -u):$(id -g)" \
                    -e HOME=/tmp \
                    -e npm_config_cache=/tmp/.npm \
                    -v "$WORKSPACE":/app:Z \
                    -w /app \
                    node:22-alpine \
                    npm ci
                '''
            }
        }

        // Stage 3: Run automated tests
        stage('Test') {
            steps {
                echo 'Running automated tests...'

                sh '''
                    docker run --rm \
                    --user "$(id -u):$(id -g)" \
                    -e HOME=/tmp \
                    -e npm_config_cache=/tmp/.npm \
                    -v "$WORKSPACE":/app:Z \
                    -w /app \
                    node:22-alpine \
                    npm test
                '''
            }
        }

        // Stage 4: Build React application
        stage('Build') {
            steps {
                echo 'Building React application...'

                sh '''
                    docker run --rm \
                    --user "$(id -u):$(id -g)" \
                    -e HOME=/tmp \
                    -e npm_config_cache=/tmp/.npm \
                    -v "$WORKSPACE":/app:Z \
                    -w /app \
                    node:22-alpine \
                    npm run build
                '''
            }
        }

        // Stage 5: Build Docker image
        stage('Docker Build') {
            steps {
                echo 'Building Docker image...'

                sh '''
                    docker build \
                    -t ${DOCKER_IMAGE}:${BUILD_NUMBER} \
                    -t ${DOCKER_IMAGE}:latest \
                    .
                '''
            }
        }

        // Stage 6: Push image to Docker Hub
        stage('Docker Push') {
            steps {
                echo 'Pushing Docker image to Docker Hub...'

                withCredentials([
                    usernamePassword(
                        credentialsId: "${DOCKER_CREDENTIALS}",
                        usernameVariable: 'DOCKERHUB_USERNAME',
                        passwordVariable: 'DOCKERHUB_TOKEN'
                    )
                ]) {
                    sh '''
                        set +x

                        echo "$DOCKERHUB_TOKEN" | docker login \
                        --username "$DOCKERHUB_USERNAME" \
                        --password-stdin

                        docker push ${DOCKER_IMAGE}:${BUILD_NUMBER}
                        docker push ${DOCKER_IMAGE}:latest

                        docker logout
                    '''
                }
            }
        }

        // Stage 7: Deploy to Cloudflare Workers
        stage('Cloudflare Deploy') {
            steps {
                echo 'Deploying portfolio to Cloudflare Workers...'

                withCredentials([
                    string(
                        credentialsId: 'cloudflare-api-token',
                        variable: 'CLOUDFLARE_API_TOKEN'
                    )
                ]) {
                    sh '''
                        set +x

                        docker run --rm \
                        -e HOME=/tmp \
                        -e npm_config_cache=/tmp/.npm \
                        -e CLOUDFLARE_API_TOKEN \
                        -v "$WORKSPACE":/app:Z \
                        -w /app \
                        node:22-alpine \
                        sh -c 'npm install --global wrangler && wrangler deploy --config wrangler.jsonc'
                    '''
                }
            }
        }
    }

    post {
        success {
            echo 'CI/CD pipeline completed successfully!'
            echo 'Docker image published to Docker Hub.'
            echo 'Portfolio deployed to Cloudflare Workers.'
        }

        failure {
            echo 'Pipeline failed. Check the stage logs for details.'
        }

        always {
            echo 'Pipeline execution finished.'
        }
    }
}
