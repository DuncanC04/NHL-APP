#!/bin/bash

echo "🚀 Setting up NHL Data Analysis Application..."

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker first."
    exit 1
fi

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose is not installed. Please install Docker Compose first."
    exit 1
fi

echo "✅ Docker and Docker Compose are installed"

# Create necessary directories if they don't exist
mkdir -p frontend/src/components
mkdir -p frontend/src/pages
mkdir -p backend/routes
mkdir -p ml-api/models
mkdir -p ml-api/database
mkdir -p database

echo "📁 Created necessary directories"

# Set up environment variables
echo "🔧 Setting up environment variables..."

# Create .env files if they don't exist
if [ ! -f .env ]; then
    cat > .env << EOF
# NHL Data Analysis Application Environment Variables

# Database Configuration
DB_HOST=postgres
DB_NAME=nhl_data
DB_USER=nhl_user
DB_PASSWORD=nhl_password
DB_PORT=5432

# Backend Configuration
NODE_ENV=development
PORT=5000
DATABASE_URL=postgresql://nhl_user:nhl_password@postgres:5432/nhl_data
ML_API_URL=http://ml-api:8000

# Frontend Configuration
REACT_APP_API_URL=http://localhost:5000
REACT_APP_ML_API_URL=http://localhost:8000

# ML API Configuration
PYTHONPATH=/app
EOF
    echo "✅ Created .env file"
fi

echo "🎯 Environment setup complete"

# Build and start the application
echo "🐳 Building and starting Docker containers..."
docker-compose up --build -d

echo "⏳ Waiting for services to start..."
sleep 30

# Check if services are running
echo "🔍 Checking service status..."

# Check PostgreSQL
if docker-compose ps postgres | grep -q "Up"; then
    echo "✅ PostgreSQL is running"
else
    echo "❌ PostgreSQL failed to start"
fi

# Check Backend
if docker-compose ps backend | grep -q "Up"; then
    echo "✅ Backend API is running"
else
    echo "❌ Backend API failed to start"
fi

# Check ML API
if docker-compose ps ml-api | grep -q "Up"; then
    echo "✅ ML API is running"
else
    echo "❌ ML API failed to start"
fi

# Check Frontend
if docker-compose ps frontend | grep -q "Up"; then
    echo "✅ Frontend is running"
else
    echo "❌ Frontend failed to start"
fi

echo ""
echo "🎉 NHL Data Analysis Application is ready!"
echo ""
echo "📊 Access the application:"
echo "   Frontend: http://localhost:3000"
echo "   Backend API: http://localhost:5000"
echo "   ML API: http://localhost:8000"
echo "   Database: localhost:5432"
echo ""
echo "📚 Documentation:"
echo "   - README.md: Project overview and setup instructions"
echo "   - API Documentation: http://localhost:5000/health"
echo "   - ML API Documentation: http://localhost:8000/docs"
echo ""
echo "🛠️  Useful commands:"
echo "   - View logs: docker-compose logs -f"
echo "   - Stop services: docker-compose down"
echo "   - Restart services: docker-compose restart"
echo "   - Rebuild: docker-compose up --build"
echo ""
echo "�� Happy analyzing!"
