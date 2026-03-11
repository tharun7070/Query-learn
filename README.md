# 🎓 QueryLearn - AI-Powered SQL Learning Assistant

An intelligent platform that converts natural language into SQL queries with step-by-step educational explanations, helping students learn database concepts through interactive practice.

## ✨ Features

- 🤖 **Natural Language to SQL**: Convert plain English questions to SQL queries
- 📚 **Step-by-Step Explanations**: Detailed breakdown of query components
- 💡 **Interactive Practice Mode**: 10+ curated scenarios with hints
- ✅ **Query Validation**: Safe execution (read-only queries)
- 🎨 **Syntax Highlighting**: Professional SQL code display
- 📊 **Live Results**: Execute and see query results instantly
- 🆓 **100% Free**: Uses Google Gemini API (no credit card required!)

## 🛠️ Tech Stack

- **Frontend**: React.js with Tailwind CSS
- **Backend**: Python Flask with RESTful API
- **Database**: PostgreSQL
- **AI**: Google Gemini 1.5 Flash (FREE!)
- **Additional**: Axios, React Syntax Highlighter

## 📋 Prerequisites

Before you begin, ensure you have:

- Python 3.9 or higher
- Node.js 16 or higher
- PostgreSQL 12 or higher
- Google Gemini API key (free) - [Get it here](https://aistudio.google.com/app/apikey)

## 🚀 Quick Start

### 1. Clone/Download the Project

```bash
cd querylearn
```

### 2. Database Setup

#### Install PostgreSQL

**Ubuntu/Debian:**
```bash
sudo apt-get update
sudo apt-get install postgresql postgresql-contrib
sudo service postgresql start
```

**macOS:**
```bash
brew install postgresql
brew services start postgresql
```

**Windows:**
Download and install from [postgresql.org](https://www.postgresql.org/download/windows/)

#### Create Database

```bash
# Access PostgreSQL
sudo -u postgres psql

# Run these SQL commands:
CREATE DATABASE querylearn_db;
CREATE USER querylearn_user WITH PASSWORD 'your_secure_password';
GRANT ALL PRIVILEGES ON DATABASE querylearn_db TO querylearn_user;
\q
```

#### Load Schema

```bash
# Navigate to backend directory
cd backend

# Load the database schema
psql -U querylearn_user -d querylearn_db -f database/schema.sql
```

### 3. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Create virtual environment (recommended)
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Create .env file
cp .env.example .env

# Edit .env file with your credentials
nano .env  # or use any text editor
```

**Configure your `.env` file:**
```env
GEMINI_API_KEY=your_gemini_api_key_here
DATABASE_URL=postgresql://querylearn_user:your_password@localhost/querylearn_db
FLASK_ENV=development
FLASK_DEBUG=True
```

**Get FREE Gemini API Key:**
1. Go to https://aistudio.google.com/app/apikey
2. Sign in with Google account
3. Click "Create API Key"
4. Copy and paste into `.env` file

### 4. Frontend Setup

```bash
# Open new terminal and navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Create .env file (optional)
echo "REACT_APP_API_URL=http://localhost:5000/api" > .env
```

### 5. Run the Application

#### Terminal 1 - Backend:
```bash
cd backend
source venv/bin/activate  # Activate virtual environment
python app.py
```

You should see:
```
🎓 QueryLearn API Server Starting...
📡 Server running on http://localhost:5000
```

#### Terminal 2 - Frontend:
```bash
cd frontend
npm start
```

Your browser should open automatically to `http://localhost:3000`

## 🎯 Usage

### Query Builder Mode

1. Type a natural language question in plain English
   - Example: "Show me all students with GPA above 3.5"
2. Click "Generate SQL"
3. View the generated SQL with syntax highlighting
4. See step-by-step explanation of each query component
5. Check the live query results

### Practice Mode

1. Click "Practice Mode" tab
2. Read the challenge question
3. Write your SQL query
4. Click "Check Answer" to validate
5. Use hints if needed
6. View solution with explanation

## 📁 Project Structure

```
querylearn/
├── backend/
│   ├── app.py                      # Main Flask application
│   ├── requirements.txt            # Python dependencies
│   ├── .env.example               # Environment variables template
│   ├── services/
│   │   ├── llm_service.py         # Gemini API integration
│   │   └── sql_service.py         # Database operations
│   └── database/
│       └── schema.sql             # Database schema & sample data
│
├── frontend/
│   ├── package.json               # Node.js dependencies
│   ├── src/
│   │   ├── App.jsx               # Main React component
│   │   ├── services/
│   │   │   └── api.js           # API service layer
│   │   └── components/           # React components (to be added)
│   └── public/
│
└── README.md
```

## 🐛 Troubleshooting

### Backend Issues

**"GEMINI_API_KEY not set"**
```bash
# Make sure .env file exists and contains your API key
cat backend/.env
```

**"Database connection failed"**
```bash
# Check if PostgreSQL is running
sudo service postgresql status  # Linux
brew services list  # macOS

# Verify database exists
psql -U querylearn_user -d querylearn_db -c "SELECT 1;"
```

**"Module not found" errors**
```bash
# Reinstall dependencies
cd backend
pip install -r requirements.txt
```

### Frontend Issues

**"Cannot connect to backend"**
- Ensure backend is running on http://localhost:5000
- Check CORS is enabled in Flask
- Verify API_BASE_URL in `frontend/src/services/api.js`

**"npm install fails"**
```bash
# Clear npm cache and retry
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

### Database Issues

**"Permission denied"**
```bash
# Grant necessary permissions
sudo -u postgres psql
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO querylearn_user;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO querylearn_user;
```

## 🔑 API Endpoints

### Query Processing
- `POST /api/query` - Convert natural language to SQL
- `POST /api/explain-sql` - Explain existing SQL query
- `POST /api/execute-sql` - Execute SQL query

### Practice Mode
- `GET /api/practice-scenarios` - Get practice questions

### Utilities
- `GET /api/schema` - Get database schema
- `POST /api/validate-sql` - Validate SQL safety
- `GET /api/health` - Health check

## 💰 Cost

**Total Cost: $0!**

- ✅ Google Gemini API: FREE (1,500 requests/day)
- ✅ PostgreSQL: FREE (self-hosted)
- ✅ React & Flask: FREE (open-source)

## 📊 Sample Queries to Try

1. "Show me all students"
2. "Find students with GPA higher than 3.5"
3. "List all courses in Computer Science department"
4. "Count how many students are in each major"
5. "Show student names and their enrolled courses"
6. "Find students who scored an 'A' in any course"

## 🤝 Contributing

This is a student project. Feel free to:
- Add more practice scenarios
- Improve UI/UX
- Add new features
- Fix bugs

## 📝 License

This project is created for educational purposes.

## 🎓 Author

Created as a 2nd year engineering project to demonstrate:
- Full-stack development skills
- AI/ML integration
- Database design
- Educational technology

## 📧 Support

If you encounter issues:
1. Check the troubleshooting section
2. Verify all prerequisites are installed
3. Ensure .env file is configured correctly
4. Check that both backend and frontend are running

## 🌟 Acknowledgments

- Google Gemini API for free AI access
- PostgreSQL community
- React and Flask communities

---

**Made with ❤️ for students learning SQL**
