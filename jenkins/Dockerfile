FROM jenkins/jenkins:lts

COPY --from=docker:cli /usr/local/bin/docker /usr/local/bin/docker

RUN jenkins-plugin-cli --plugins \
  configuration-as-code:latest \
  workflow-aggregator:latest \
  git:latest \
  credentials-binding:latest \
  github:latest
