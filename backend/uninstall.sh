#!/bin/bash

# Exit immediately if a command exits with a non-zero status
set -e

echo "🧹 Starting uninstallation of Node.js, npm, PM2, and PostgreSQL..."

# Remove Node.js and npm
echo "🔻 Removing Node.js and npm..."
sudo apt-get remove -y nodejs npm
sudo apt-get purge -y nodejs npm
sudo apt-get autoremove -y
sudo rm -rf /usr/local/lib/node_modules
sudo rm -rf ~/.npm ~/.nvm ~/.node-gyp

# Remove PM2
echo "🔻 Removing PM2..."
sudo npm uninstall -g pm2 || true
sudo rm -rf ~/.pm2

# Remove PostgreSQL
echo "🔻 Stopping and removing PostgreSQL..."
sudo systemctl stop postgresql || true
sudo apt-get --purge remove -y postgresql\*
sudo apt-get autoremove -y
sudo rm -rf /etc/postgresql /etc/postgresql-common /var/lib/postgresql
sudo deluser postgres || true
sudo delgroup postgres || true

# Cleanup
echo "🧽 Cleaning up package cache..."
sudo apt-get clean

echo "✅ Uninstallation complete!"
