#!/bin/sh
# Creates the ghcr-token credential and the yaz Pipeline job through the
# Jenkins API, reading .env. Run after `docker compose up -d jenkins`.
set -eu
cd "$(dirname "$0")/.."
set -a
. ./.env
set +a

for var in JENKINS_ADMIN_USER JENKINS_ADMIN_PASSWORD GHCR_USER GHCR_TOKEN; do
    if [ -z "$(eval "printf '%s' \"\${$var:-}\"")" ]; then
        echo "setup.sh: $var is required in .env" >&2
        exit 1
    fi
done

JENKINS_URL="${JENKINS_URL:-http://127.0.0.1:8080}"
AUTH="$JENKINS_ADMIN_USER:$JENKINS_ADMIN_PASSWORD"
JAR=$(mktemp)
trap 'rm -f "$JAR"' EXIT

crumb_header=$(curl -fsS -c "$JAR" -b "$JAR" -u "$AUTH" "$JENKINS_URL/crumbIssuer/api/json" \
    | python3 -c 'import json,sys; d=json.load(sys.stdin); print(d["crumbRequestField"] + ":" + d["crumb"])')

CRED_JSON=$(GHCR_USER="$GHCR_USER" GHCR_TOKEN="$GHCR_TOKEN" python3 -c '
import json, os
print(json.dumps({"": "0", "credentials": {
    "$class": "com.cloudbees.plugins.credentials.impl.UsernamePasswordCredentialsImpl",
    "scope": "GLOBAL",
    "id": "ghcr-token",
    "description": "GHCR push token from local .env",
    "username": os.environ["GHCR_USER"],
    "password": os.environ["GHCR_TOKEN"],
}}))')

curl -fsS -c "$JAR" -b "$JAR" -u "$AUTH" -H "$crumb_header" -X POST \
    "$JENKINS_URL/credentials/store/system/domain/_/credential/ghcr-token/doDelete" \
    -o /dev/null || true
curl -fsS -c "$JAR" -b "$JAR" -u "$AUTH" -H "$crumb_header" \
    --data-urlencode "json=$CRED_JSON" \
    "$JENKINS_URL/credentials/store/system/domain/_/createCredentials" \
    -o /dev/null -w 'credential ghcr-token: %{http_code}\n'

JOB_XML=$(cat <<'EOF'
<?xml version='1.1' encoding='UTF-8'?>
<flow-definition plugin="workflow-job">
  <actions/>
  <definition class="org.jenkinsci.plugins.workflow.cps.CpsScmFlowDefinition" plugin="workflow-cps">
    <scm class="hudson.plugins.git.GitSCM" plugin="git">
      <configVersion>2</configVersion>
      <userRemoteConfigs>
        <hudson.plugins.git.UserRemoteConfig>
          <url>https://github.com/amensegni/yaz.git</url>
        </hudson.plugins.git.UserRemoteConfig>
      </userRemoteConfigs>
      <branches>
        <hudson.plugins.git.BranchSpec>
          <name>*/feature/add-docker-jenkins</name>
        </hudson.plugins.git.BranchSpec>
      </branches>
      <doGenerateSubmoduleConfigurations>false</doGenerateSubmoduleConfigurations>
      <submoduleCfg class="empty-list"/>
      <extensions/>
    </scm>
    <scriptPath>Jenkinsfile</scriptPath>
    <lightweight>true</lightweight>
  </definition>
  <triggers/>
  <disabled>false</disabled>
</flow-definition>
EOF
)

if curl -fsS -c "$JAR" -b "$JAR" -u "$AUTH" "$JENKINS_URL/job/yaz/api/json" \
    -o /dev/null 2>/dev/null; then
    curl -fsS -c "$JAR" -b "$JAR" -u "$AUTH" -H "$crumb_header" -H 'Content-Type: application/xml' -X POST \
        --data-binary "$JOB_XML" "$JENKINS_URL/job/yaz/config.xml" \
        -o /dev/null -w 'job yaz updated: %{http_code}\n'
else
    curl -fsS -c "$JAR" -b "$JAR" -u "$AUTH" -H "$crumb_header" -H 'Content-Type: application/xml' -X POST \
        --data-binary "$JOB_XML" "$JENKINS_URL/createItem?name=yaz" \
        -o /dev/null -w 'job yaz created: %{http_code}\n'
fi
