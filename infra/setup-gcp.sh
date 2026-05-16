#!/bin/bash
# ─────────────────────────────────────────────────────────────────────────────
# setup-gcp.sh — One-time Google Cloud infrastructure provisioning
#
# Run this ONCE to set up your entire GCP infrastructure.
# After this, deployments are handled automatically by Cloud Build.
#
# Prerequisites:
#   - gcloud CLI installed and authenticated
#   - Billing account linked to the project
#
# Usage:
#   chmod +x setup-gcp.sh
#   ./setup-gcp.sh YOUR_PROJECT_ID
# ─────────────────────────────────────────────────────────────────────────────

set -e  # Exit immediately on any error

PROJECT_ID=${1:-"your-project-id"}
REGION="asia-south1"          # Mumbai — lowest latency for India
DB_INSTANCE="boothmarket-db"
DB_NAME="boothmarket"
DB_USER="boothmarket_user"

echo "═══════════════════════════════════════════════"
echo "  BoothMarket GCP Infrastructure Setup"
echo "  Project: $PROJECT_ID | Region: $REGION"
echo "═══════════════════════════════════════════════"

# ── 1. Set active project ─────────────────────────────────────────────────────
gcloud config set project $PROJECT_ID

# ── 2. Enable required APIs ───────────────────────────────────────────────────
echo "→ Enabling GCP APIs..."
gcloud services enable \
  run.googleapis.com \
  sql-component.googleapis.com \
  sqladmin.googleapis.com \
  storage.googleapis.com \
  secretmanager.googleapis.com \
  cloudbuild.googleapis.com \
  artifactregistry.googleapis.com \
  --project=$PROJECT_ID

echo "✓ APIs enabled"

# ── 3. Artifact Registry (Docker image storage) ───────────────────────────────
echo "→ Creating Artifact Registry repository..."
gcloud artifacts repositories create boothmarket \
  --repository-format=docker \
  --location=$REGION \
  --description="BoothMarket container images" \
  --project=$PROJECT_ID || echo "  (already exists)"

echo "✓ Artifact Registry ready"

# ── 4. Cloud SQL (PostgreSQL 15) ──────────────────────────────────────────────
echo "→ Creating Cloud SQL instance (this takes ~5 minutes)..."
gcloud sql instances create $DB_INSTANCE \
  --database-version=POSTGRES_15 \
  --region=$REGION \
  --tier=db-g1-small \           # Start small — upgrade later
  --storage-auto-increase \
  --backup-start-time=03:00 \    # 3 AM IST backup window
  --deletion-protection \
  --project=$PROJECT_ID || echo "  (already exists)"

# Create the database
gcloud sql databases create $DB_NAME \
  --instance=$DB_INSTANCE \
  --project=$PROJECT_ID || echo "  (database already exists)"

# Create the DB user with a strong password
DB_PASSWORD=$(openssl rand -base64 32)
gcloud sql users create $DB_USER \
  --instance=$DB_INSTANCE \
  --password=$DB_PASSWORD \
  --project=$PROJECT_ID || echo "  (user already exists)"

DB_CONNECTION_NAME=$(gcloud sql instances describe $DB_INSTANCE \
  --project=$PROJECT_ID --format='value(connectionName)')

DATABASE_URL="postgresql://$DB_USER:$DB_PASSWORD@/$DB_NAME?host=/cloudsql/$DB_CONNECTION_NAME"

echo "✓ Cloud SQL instance ready: $DB_CONNECTION_NAME"
echo "  DATABASE_URL saved to Secret Manager (see next step)"

# ── 5. GCS Bucket (product images) ───────────────────────────────────────────
echo "→ Creating Cloud Storage bucket..."
GCS_BUCKET="$PROJECT_ID-boothmarket-assets"
gsutil mb -p $PROJECT_ID -c STANDARD -l $REGION gs://$GCS_BUCKET || echo "  (already exists)"

# Make the bucket publicly readable (product images are public)
gsutil iam ch allUsers:objectViewer gs://$GCS_BUCKET

# Enable CORS for the frontend to access images
cat > /tmp/cors.json << 'EOF'
[{
  "origin": ["*"],
  "method": ["GET"],
  "maxAgeSeconds": 3600
}]
EOF
gsutil cors set /tmp/cors.json gs://$GCS_BUCKET

echo "✓ GCS bucket ready: $GCS_BUCKET"

# ── 6. Secret Manager ────────────────────────────────────────────────────────
echo "→ Storing secrets in Secret Manager..."

# Database URL
echo -n "$DATABASE_URL" | gcloud secrets create boothmarket-db-url \
  --data-file=- --project=$PROJECT_ID 2>/dev/null || \
  echo -n "$DATABASE_URL" | gcloud secrets versions add boothmarket-db-url \
  --data-file=- --project=$PROJECT_ID

# JWT secrets (generate strong random values)
JWT_SECRET=$(openssl rand -hex 32)
JWT_REFRESH_SECRET=$(openssl rand -hex 32)

echo -n "$JWT_SECRET" | gcloud secrets create boothmarket-jwt-secret \
  --data-file=- --project=$PROJECT_ID 2>/dev/null || \
  echo -n "$JWT_SECRET" | gcloud secrets versions add boothmarket-jwt-secret \
  --data-file=- --project=$PROJECT_ID

echo -n "$JWT_REFRESH_SECRET" | gcloud secrets create boothmarket-jwt-refresh \
  --data-file=- --project=$PROJECT_ID 2>/dev/null || \
  echo -n "$JWT_REFRESH_SECRET" | gcloud secrets versions add boothmarket-jwt-refresh \
  --data-file=- --project=$PROJECT_ID

# GCS bucket name
echo -n "$GCS_BUCKET" | gcloud secrets create boothmarket-gcs-bucket \
  --data-file=- --project=$PROJECT_ID 2>/dev/null || \
  echo -n "$GCS_BUCKET" | gcloud secrets versions add boothmarket-gcs-bucket \
  --data-file=- --project=$PROJECT_ID

echo ""
echo "⚠️  ACTION REQUIRED: Add your SendGrid API key manually:"
echo "   echo -n 'SG.YOUR_KEY_HERE' | gcloud secrets create boothmarket-sendgrid --data-file=- --project=$PROJECT_ID"
echo ""

echo "✓ Secrets stored in Secret Manager"

# ── 7. Cloud Build IAM permissions ───────────────────────────────────────────
echo "→ Granting Cloud Build permissions..."
PROJECT_NUMBER=$(gcloud projects describe $PROJECT_ID --format='value(projectNumber)')
BUILD_SA="$PROJECT_NUMBER@cloudbuild.gserviceaccount.com"

# Cloud Build needs to deploy to Cloud Run and read secrets
for ROLE in roles/run.admin roles/secretmanager.secretAccessor roles/cloudsql.client roles/storage.admin; do
  gcloud projects add-iam-policy-binding $PROJECT_ID \
    --member="serviceAccount:$BUILD_SA" \
    --role="$ROLE" --quiet
done

# Allow Cloud Build to act as the Compute service account (needed for Cloud Run deploy)
gcloud iam service-accounts add-iam-policy-binding \
  "$PROJECT_NUMBER-compute@developer.gserviceaccount.com" \
  --member="serviceAccount:$BUILD_SA" \
  --role="roles/iam.serviceAccountUser" --quiet

echo "✓ IAM permissions granted"

# ── 8. Connect Cloud Build to GitHub ─────────────────────────────────────────
echo ""
echo "═══════════════════════════════════════════════"
echo "  ✅ Infrastructure Setup Complete!"
echo "═══════════════════════════════════════════════"
echo ""
echo "Next steps:"
echo ""
echo "1. Run database migrations:"
echo "   psql \"$DATABASE_URL\" -f backend/migrations/001_initial_schema.sql"
echo ""
echo "2. Add your SendGrid API key to Secret Manager (see above)"
echo ""
echo "3. Connect GitHub repo to Cloud Build:"
echo "   → https://console.cloud.google.com/cloud-build/triggers"
echo "   → Create trigger → GitHub → Select repo → Push to main"
echo "   → Config: infra/cloudbuild.yaml"
echo ""
echo "4. Commit and push to trigger your first deployment."
echo ""
echo "  Bucket: gs://$GCS_BUCKET"
echo "  DB:     $DB_CONNECTION_NAME"
echo ""
