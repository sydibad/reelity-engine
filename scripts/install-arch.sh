#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────────────────────
# Reelity Outbound OS — Arch Linux installer
# Run once: chmod +x scripts/install-arch.sh && ./scripts/install-arch.sh
# ─────────────────────────────────────────────────────────────────────────────
set -euo pipefail

RED='\033[0;31m'; GREEN='\033[0;32m'; YELLOW='\033[1;33m'; CYAN='\033[0;36m'; NC='\033[0m'
info()  { echo -e "${CYAN}[reelity]${NC} $1"; }
ok()    { echo -e "${GREEN}[reelity]${NC} $1"; }
warn()  { echo -e "${YELLOW}[reelity]${NC} $1"; }
fail()  { echo -e "${RED}[reelity]${NC} $1"; exit 1; }

PROJECT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
cd "$PROJECT_DIR"

echo ""
echo -e "${CYAN}╔══════════════════════════════════════════════════╗${NC}"
echo -e "${CYAN}║   Reelity Outbound OS — Arch Linux Setup        ║${NC}"
echo -e "${CYAN}╚══════════════════════════════════════════════════╝${NC}"
echo ""

# ── 1. System packages ──────────────────────────────────────────────────────

info "Installing system dependencies (nodejs, npm, postgresql)..."

if ! command -v pacman &>/dev/null; then
  fail "This script is for Arch Linux (pacman not found)."
fi

sudo pacman -S --needed --noconfirm nodejs npm postgresql

ok "System packages installed."

# ── 2. PostgreSQL ────────────────────────────────────────────────────────────

info "Setting up PostgreSQL..."

# Initialize the data directory if it doesn't exist
if [ ! -d /var/lib/postgres/data ] || [ -z "$(ls -A /var/lib/postgres/data 2>/dev/null)" ]; then
  warn "Initializing PostgreSQL data directory..."
  sudo -u postgres initdb -D /var/lib/postgres/data
fi

# Start and enable the service
if ! systemctl is-active --quiet postgresql; then
  sudo systemctl start postgresql
  sudo systemctl enable postgresql
  ok "PostgreSQL service started and enabled."
else
  ok "PostgreSQL is already running."
fi

# Wait for postgres to be ready
for i in {1..10}; do
  if sudo -u postgres psql -c "SELECT 1" &>/dev/null; then break; fi
  sleep 1
done

# Create the role and database (idempotent)
sudo -u postgres psql -tc "SELECT 1 FROM pg_roles WHERE rolname='reelity'" | grep -q 1 || \
  sudo -u postgres psql -c "CREATE ROLE reelity WITH LOGIN PASSWORD 'reelity';"

sudo -u postgres psql -tc "SELECT 1 FROM pg_database WHERE datname='reelity_outbound'" | grep -q 1 || \
  sudo -u postgres psql -c "CREATE DATABASE reelity_outbound OWNER reelity;"

ok "Database 'reelity_outbound' ready (role: reelity)."

# ── 3. Environment file ─────────────────────────────────────────────────────

if [ ! -f "$PROJECT_DIR/.env" ]; then
  info "Creating .env file..."
  cat > "$PROJECT_DIR/.env" <<'ENVFILE'
DATABASE_URL=postgresql://reelity:reelity@localhost:5432/reelity_outbound
ENVFILE
  ok ".env created."
else
  ok ".env already exists — not overwriting."
fi

# ── 4. Node dependencies ────────────────────────────────────────────────────

info "Installing Node.js dependencies..."
npm install
ok "Dependencies installed."

# ── 5. Database schema ───────────────────────────────────────────────────────

info "Pushing database schema (self-healing will also run at boot)..."
npx drizzle-kit push --force
ok "Schema applied."

# ── 6. Build ─────────────────────────────────────────────────────────────────

info "Building production app..."
npm run build
ok "Build complete."

# ── 7. Launcher script ──────────────────────────────────────────────────────

LAUNCHER="$PROJECT_DIR/reelity"
cat > "$LAUNCHER" <<LAUNCH
#!/usr/bin/env bash
# Launch Reelity Outbound OS
cd "$PROJECT_DIR"
PORT=\${1:-4000}
echo "[reelity] Starting on http://localhost:\$PORT"
exec npm start -- -p \$PORT
LAUNCH
chmod +x "$LAUNCHER"
ok "Launcher created: ./reelity [port]"

# ── 8. Systemd service (optional) ───────────────────────────────────────────

SERVICE_FILE="$PROJECT_DIR/scripts/reelity.service"
cat > "$SERVICE_FILE" <<SERVICE
[Unit]
Description=Reelity Outbound OS
After=network.target postgresql.service
Requires=postgresql.service

[Service]
Type=simple
User=$USER
WorkingDirectory=$PROJECT_DIR
ExecStart=$(which node) $PROJECT_DIR/node_modules/.bin/next start -p 4000
Restart=always
RestartSec=5
Environment=NODE_ENV=production
EnvironmentFile=$PROJECT_DIR/.env

[Install]
WantedBy=multi-user.target
SERVICE
ok "Systemd unit file created: scripts/reelity.service"

echo ""
echo -e "${GREEN}╔══════════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║   Setup complete!                                ║${NC}"
echo -e "${GREEN}╚══════════════════════════════════════════════════╝${NC}"
echo ""
echo -e "  ${CYAN}Quick start:${NC}"
echo -e "    ./reelity            → http://localhost:4000"
echo -e "    ./reelity 3000       → http://localhost:3000"
echo ""
echo -e "  ${CYAN}Run as a 24/7 background service:${NC}"
echo -e "    sudo cp scripts/reelity.service /etc/systemd/system/"
echo -e "    sudo systemctl daemon-reload"
echo -e "    sudo systemctl enable --now reelity"
echo -e "    journalctl -u reelity -f     (view logs)"
echo ""
echo -e "  ${CYAN}Open the app:${NC}"
echo -e "    http://localhost:4000"
echo ""
