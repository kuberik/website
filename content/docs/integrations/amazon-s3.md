---
title: "Amazon S3"
description: "Coordinate Environments across clusters through an S3 bucket instead of GitHub."
type_: integration
weight: 25
---

Store every deploy in one S3 bucket that all your clusters share, so [Environments](/docs/concepts/environments/) promote across clusters without GitHub and without its API rate limit. With an SQS queue per cluster, the next tier opens its gate about a second after the upstream bake ends.

Use the S3 backend when:

- you run more than a few dozen Environments on one GitHub token. Each reconcile calls the GitHub Deployments API dozens of times, and the token's 5,000 requests per hour run out.
- the next tier should react in about a second instead of at the next poll (`requeueInterval`, 1 minute by default).
- your images are not built from a GitHub repository.

Tiers, sites, waves and gates behave exactly as with the [GitHub backend](/docs/integrations/github/): the controller runs the same logic and only stores deployments elsewhere. All tiers of one app must use the same backend, bucket and prefix.

## Point an Environment at a bucket

An `EnvironmentStore` holds the bucket and its credentials, in the Environment's own namespace. The Environment names it in `backend.storeRef`:

```yaml {filename="environment.yaml"}
apiVersion: v1
kind: ServiceAccount
metadata:
  name: kuberik-environments
  namespace: hello-world
  annotations:
    eks.amazonaws.com/role-arn: arn:aws:iam::123456789012:role/kuberik-env-hello-world
---
apiVersion: environments.kuberik.com/v1alpha1
kind: EnvironmentStore
metadata:
  name: default
  namespace: hello-world
spec:
  s3:
    bucket: acme-kuberik-environments
    region: eu-west-1
    serviceAccountName: kuberik-environments
    # This cluster's queue of the bucket's object events.
    eventsQueueURL: https://sqs.eu-west-1.amazonaws.com/123456789012/kuberik-environments-prod
---
apiVersion: environments.kuberik.com/v1alpha1
kind: Environment
metadata:
  name: hello-world-production
  namespace: hello-world
spec:
  rolloutRef:
    name: hello-world
  name: hello-world          # same in every tier
  environment: production
  backend:
    type: s3
    project: acme/hello-world  # key prefix in the bucket
    storeRef:
      name: default
```

The `EnvironmentStore` fields:

- `bucket`, `region`: the shared bucket. Every cluster uses the same one.
- `prefix`: prepended to every key, `environments` by default.
- `endpoint`: an S3-compatible service such as MinIO, R2 or LocalStack. Leave it empty on AWS.
- `serviceAccountName` or `secretRef`, exactly one. With `serviceAccountName`, the controller requests a token for that ServiceAccount and assumes the IAM role in its `eks.amazonaws.com/role-arn` annotation. The ServiceAccount runs no pods. With `secretRef`, the Secret holds `accessKeyID`, `secretAccessKey` and optionally `sessionToken`.
- `eventsQueueURL`: optional. Without it, Environments poll the bucket every `requeueInterval`.

`backend.project` is any `owner/repo` pair. It becomes the key prefix `<prefix>/<owner>/<repo>/`, so IAM policies can limit a namespace to its own apps.

## Create the bucket and queues

Create one bucket for all clusters, turn on its EventBridge notifications, and give each cluster its own SQS queue with an EventBridge rule that sends the bucket's `Object Created` events to it:

```json {filename="event-pattern.json"}
{
  "source": ["aws.s3"],
  "detail-type": ["Object Created"],
  "detail": {
    "bucket": { "name": ["acme-kuberik-environments"] },
    "object": { "key": [{ "prefix": "environments/" }] }
  }
}
```

Each queue's policy lets `events.amazonaws.com` call `sqs:SendMessage`. Keep versioning on: the controller writes each deploy with conditional requests, so clusters never overwrite each other.

The controller also reads S3 event notifications sent straight to SQS or through an SNS topic. S3 cannot send the same event to two queues directly, so with several clusters, use EventBridge or one SNS topic that fans out to every queue.

The environment-controller repository has a Pulumi program that creates all of this: [examples/pulumi-s3-backend](https://github.com/kuberik/environment-controller/tree/main/examples/pulumi-s3-backend).

## Grant each namespace its own role

Give every namespace that has Environments a role that only reaches its own apps:

```json {filename="policy.json"}
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": ["s3:GetObject", "s3:PutObject"],
      "Resource": "arn:aws:s3:::acme-kuberik-environments/environments/acme/hello-world/*"
    },
    {
      "Effect": "Allow",
      "Action": "s3:ListBucket",
      "Resource": "arn:aws:s3:::acme-kuberik-environments",
      "Condition": { "StringLike": { "s3:prefix": "environments/acme/hello-world/*" } }
    },
    {
      "Effect": "Allow",
      "Action": [
        "sqs:ReceiveMessage",
        "sqs:DeleteMessage",
        "sqs:ChangeMessageVisibility",
        "sqs:GetQueueAttributes"
      ],
      "Resource": "arn:aws:sqs:eu-west-1:123456789012:kuberik-environments-*"
    }
  ]
}
```

Trust the role for `sts:AssumeRoleWithWebIdentity` from each cluster's OIDC provider, with subject `system:serviceaccount:hello-world:kuberik-environments` and audience `sts.amazonaws.com`. The controller itself needs no AWS credentials.

One cluster's stores can share its queue. The controller polls each queue once, with the credentials of the first store that names it, so every namespace role that names the queue needs the SQS permissions.

## Run it locally with LocalStack

LocalStack provides S3, SQS and SNS on one endpoint. Start it on the Docker network of your kind clusters, then create the bucket, a topic and one queue per cluster:

```bash {filename="Terminal"}
docker run -d --name localstack --network kind -p 127.0.0.1:4566:4566 \
  -e SERVICES=s3,sqs,sns localstack/localstack:4.9

aws() { docker exec localstack awslocal "$@"; }
aws s3api create-bucket --bucket kuberik-environments
TOPIC=$(aws sns create-topic --name kuberik-environments-events --query TopicArn --output text)
for cluster in dev prod; do
  URL=$(aws sqs create-queue --queue-name kuberik-environments-$cluster --query QueueUrl --output text)
  ARN=$(aws sqs get-queue-attributes --queue-url $URL --attribute-names QueueArn --query Attributes.QueueArn --output text)
  aws sns subscribe --topic-arn $TOPIC --protocol sqs --notification-endpoint $ARN
done
aws s3api put-bucket-notification-configuration --bucket kuberik-environments \
  --notification-configuration "{\"TopicConfigurations\":[{\"TopicArn\":\"$TOPIC\",\"Events\":[\"s3:ObjectCreated:*\"]}]}"
```

Point each cluster's store at it with static keys. LocalStack accepts any:

```yaml {filename="store-local.yaml"}
apiVersion: v1
kind: Secret
metadata:
  name: s3-credentials
  namespace: hello-world
stringData:
  accessKeyID: test
  secretAccessKey: test
---
apiVersion: environments.kuberik.com/v1alpha1
kind: EnvironmentStore
metadata:
  name: default
  namespace: hello-world
spec:
  s3:
    bucket: kuberik-environments
    region: us-east-1
    endpoint: http://localstack:4566
    secretRef:
      name: s3-credentials
    eventsQueueURL: http://localstack:4566/000000000000/kuberik-environments-dev  # -prod in the prod cluster
```

Leave versioning off in LocalStack: on a versioned bucket it sometimes returns the previous version right after concurrent writes.

## Check what is stored

Each deploy is one JSON object holding the deployment and its statuses, under `<prefix>/<owner>/<repo>/<task>/<environment>/<id>.json`:

```bash {filename="Terminal"}
aws s3 ls --recursive s3://acme-kuberik-environments/environments/acme/hello-world/
```

The bucket starts empty. When you switch an app from GitHub to S3, the first reconcile in each cluster records its sites again from the Rollout's history. Switch every tier of the app at once.
