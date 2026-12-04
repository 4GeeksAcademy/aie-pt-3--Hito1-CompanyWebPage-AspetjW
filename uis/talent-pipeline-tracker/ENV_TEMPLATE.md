# HealthCore M3 - Talent Pipeline Tracker Environment Template
# To use: Copy this file to .env.local and configure with your values

# ============================================================
# API Configuration
# ============================================================

# Backend API URL for candidate operations
# Default: http://localhost:8000/api (FastAPI backend)
NEXT_PUBLIC_API_URL=http://localhost:8000/api

# ============================================================
# Application Environment
# ============================================================

# Current environment (development|staging|production)
# Used to adjust UI behavior and logging
NEXT_PUBLIC_APP_ENV=development

# ============================================================
# Feature Flags (Optional)
# ============================================================

# Enable/disable analytics tracking
# Default: false (disabled in development)
NEXT_PUBLIC_FEATURE_ANALYTICS=false

# Enable/disable beta features
# Default: false
NEXT_PUBLIC_FEATURE_BETA=false

# ============================================================
# Logging Configuration
# ============================================================

# Log level for client-side logging (error|warn|info|debug)
# Default: info
NEXT_PUBLIC_LOG_LEVEL=info

# ============================================================
# UI Customization (Optional)
# ============================================================

# Application title shown in browser tab
NEXT_PUBLIC_APP_TITLE=HealthCore - Candidates Tracker

# Healthcare context indicator
# When true, displays HealthCore branding and healthcare-specific UI
NEXT_PUBLIC_HEALTHCARE_MODE=true
