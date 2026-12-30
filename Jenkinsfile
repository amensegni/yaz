pipeline {
    agent any

    environment {
        IMAGE = "ghcr.io/amensegni/yaz"
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Docker build and health verify') {
            steps {
                sh '''
                    set -eu
                    LOCAL="yaz:${GIT_COMMIT}"
                    VERIFY="yaz-verify-${BUILD_NUMBER}"
                    docker build -t "$LOCAL" .
                    docker run -d --name "$VERIFY" "$LOCAL"
                    trap 'docker rm -f "$VERIFY" >/dev/null 2>&1 || true' EXIT
                    for i in $(seq 1 20); do
                        if docker exec "$VERIFY" bun -e "fetch('http://127.0.0.1:3000/health').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"; then
                            exit 0
                        fi
                        sleep 1
                    done
                    exit 1
                '''
            }
        }

        stage('Push to GHCR') {
            steps {
                withCredentials([usernamePassword(credentialsId: 'ghcr-token', usernameVariable: 'GHCR_USER', passwordVariable: 'GHCR_TOKEN')]) {
                    sh '''
                        set -eu
                        LOCAL="yaz:${GIT_COMMIT}"
                        echo "$GHCR_TOKEN" | docker login ghcr.io -u "$GHCR_USER" --password-stdin
                        trap 'docker logout ghcr.io >/dev/null 2>&1 || true' EXIT
                        docker tag "$LOCAL" "${IMAGE}:${GIT_COMMIT}"
                        docker tag "$LOCAL" "${IMAGE}:latest"
                        docker push "${IMAGE}:${GIT_COMMIT}"
                        docker push "${IMAGE}:latest"
                    '''
                }
            }
        }
    }
}
