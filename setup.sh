#!/bin/bash

# QueryLearn Setup Script
# This script helps you set up the project quickly

echo "🎓 QueryLearn - Setup Script"
echo "================================"
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check Python
echo "Checking Python installation..."
if command -v python3 &> /dev/null; then
    PYTHON_VERSION=$(python3 --version)
    echo -e "${GREEN}✓${NC} Python found: $PYTHON_VERSION"
else
    echo -e "${RED}✗${NC} Python 3 not found. Please install Python 3.9 or higher."
    exit 1
fi

# Check Node.js
echo "Checking Node.js installation..."
if command -v node &> /dev/null; then
    NODE_VERSION=$(node --version)
    echo -e "${GREEN}✓${NC} Node.js found: $NODE_VERSION"
else
    echo -e "${RED}✗${NC} Node.js not found. Please install Node.js 16 or higher."
    exit 1
fi

# Check PostgreSQL
echo "Checking PostgreSQL installation..."
if command -v psql &> /dev/null; then
    POSTGRES_VERSION=$(psql --version)
    echo -e "${GREEN}✓${NC} PostgreSQL found: $POSTGRES_VERSION"
else
    echo -e "${YELLOW}⚠${NC} PostgreSQL not found. Please install PostgreSQL 12 or higher."
    echo "  Ubuntu/Debian: sudo apt-get install postgresql"
    echo "  macOS: brew install postgresql"
    exit 1
fi

echo ""
echo "================================"
echo "Setting up Backend..."
echo "================================"

cd backend

# Create virtual environment
if [ ! -d "venv" ]; then
    echo "Creating Python virtual environment..."
    python3 -m venv venv
    echo -e "${GREEN}✓${NC} Virtual environment created"
else
    echo -e "${GREEN}✓${NC} Virtual environment already exists"
fi

# Activate virtual environment
source venv/bin/activate

# Install Python dependencies
echo "Installing Python dependencies..."
pip install -r requirements.txt
echo -e "${GREEN}✓${NC} Python dependencies installed"

# Create .env if it doesn't exist
if [ ! -f ".env" ]; then
    echo "Creating .env file..."
    cp .env.example .env
    echo -e "${YELLOW}⚠${NC} Please edit backend/.env and add your:"
    echo "  - GEMINI_API_KEY (get free key from https://aistudio.google.com/app/apikey)"
    echo "  - DATABASE_URL (update with your PostgreSQL password)"
else
    echo -e "${GREEN}✓${NC} .env file already exists"
fi

cd ..

echo ""
echo "================================"
echo "Setting up Frontend..."
echo "================================"

cd frontend

# Install Node dependencies
echo "Installing Node.js dependencies (this may take a few minutes)..."
npm install
echo -e "${GREEN}✓${NC} Node.js dependencies installed"

cd ..

echo ""
echo "================================"
echo "Database Setup"
echo "================================"
echo ""
echo "To complete the setup, you need to:"
echo ""
echo "1. Create PostgreSQL database:"
echo "   ${YELLOW}sudo -u postgres psql${NC}"
echo "   ${YELLOW}CREATE DATABASE querylearn_db;${NC}"
echo "   ${YELLOW}CREATE USER querylearn_user WITH PASSWORD 'your_password';${NC}"
echo "   ${YELLOW}GRANT ALL PRIVILEGES ON DATABASE querylearn_db TO querylearn_user;${NC}"
echo "   ${YELLOW}\\q${NC}"
echo ""
echo "2. Load database schema:"
echo "   ${YELLOW}psql -U querylearn_user -d querylearn_db -f backend/database/schema.sql${NC}"
echo ""
echo "3. Configure your API key in backend/.env:"
echo "   ${YELLOW}nano backend/.env${NC}"
echo ""
echo "================================"
echo "${GREEN}Setup Complete!${NC}"
echo "================================"
echo ""
echo "To run the application:"
echo ""
echo "Terminal 1 (Backend):"
echo "  ${YELLOW}cd backend${NC}"
echo "  ${YELLOW}source venv/bin/activate${NC}"
echo "  ${YELLOW}python app.py${NC}"
echo ""
echo "Terminal 2 (Frontend):"
echo "  ${YELLOW}cd frontend${NC}"
echo "  ${YELLOW}npm start${NC}"
echo ""
echo "Then open http://localhost:3000 in your browser!"
echo ""
