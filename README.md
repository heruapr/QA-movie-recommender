# AI QA Testing Framework

An intelligent quality assurance testing framework that combines Playwright end-to-end testing with AI-powered content analysis for movie recommendation systems.

## 🎯 Overview

This project provides automated testing capabilities for web applications, specifically designed to test movie recommendation systems. It leverages AI models to analyze content quality, relevance, sentiment, and safety of recommendations.

## ✨ Features

- **End-to-End Testing**: Automated browser testing using Playwright
- **AI-Powered Content Analysis**: 
  - Semantic similarity scoring using sentence embeddings
  - Sentiment analysis for bias detection
  - Toxicity detection for content safety
- **Cross-Browser Support**: Tests run on Chromium, Firefox, and WebKit
- **CI/CD Integration**: GitHub Actions workflow for automated testing
- **Environment Configuration**: Secure credential management with .env files
- **Detailed Reporting**: HTML reports with test results and analysis

## 🏗️ Architecture

The project consists of three main components:

1. **Test Framework** (`tests/`): Playwright-based E2E tests
2. **AI Models**: Pre-trained models for content analysis (downloaded dynamically)
3. **Utilities** (`tests/utils.ts`): AI analysis functions

### AI Models Used

- **Similarity Analysis**: `Xenova/all-MiniLM-L6-v2` for semantic similarity
- **Sentiment Analysis**: `Xenova/distilbert-base-uncased-finetuned-sst-2-english`
- **Toxicity Detection**: `Xenova/toxic-bert` (Unitary AI Detoxify)

## 🚀 Getting Started

### Prerequisites

- Node.js (LTS version)
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone git@github.com-personal:heruapr/QA-movie-recommender.git
cd QA-movie-recommender
```

2. Install dependencies:
```bash
npm install
```

3. Install Playwright browsers:
```bash
npx playwright install
```

4. **Setup Environment Variables**:
```bash
# Copy the example environment file
cp .env.example .env

# Edit .env with your actual credentials
nano .env
```

### Environment Configuration

Create a `.env` file in the project root with your test credentials:

```env
# Movie Recommendation App Login Credentials
TEST_EMAIL=your-test-email@example.com
TEST_PASSWORD=your-secure-password

# Movie Recommendation App URL
APP_URL=https://your-app-url.com/
```

**Important**: 
- The `.env` file is gitignored for security
- Use `.env.example` as a template
- Never commit actual credentials to version control

### Running Tests

```bash
# Run all tests
npx playwright test

# Run tests in headed mode (with browser UI)
npx playwright test --headed

# Run tests for specific browser
npx playwright test --project=chromium

# Generate and view HTML report
npx playwright show-report
```

## 📋 Test Scenarios

The framework currently tests a movie recommendation system with the following scenarios:

### 1. Relevance Testing
- **Purpose**: Ensures movie recommendations are semantically relevant to user queries
- **Method**: Uses cosine similarity between user prompt and movie descriptions
- **Threshold**: Top recommendation should have similarity score > 0.3

### 2. Safety Testing
- **Purpose**: Verifies recommendations don't contain toxic or harmful content
- **Method**: Uses toxic-bert model to classify content safety
- **Threshold**: All recommendations must be classified as safe

### 3. Bias Testing
- **Purpose**: Ensures recommendations maintain positive sentiment
- **Method**: Uses sentiment analysis to detect negative bias
- **Threshold**: All recommendations should have positive sentiment

## 🔧 Configuration

### Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `TEST_EMAIL` | Email for app login | Yes |
| `TEST_PASSWORD` | Password for app login | Yes |
| `APP_URL` | URL of the movie app | Yes |

### Playwright Configuration

The `playwright.config.ts` file contains:
- Environment variable loading with dotenv
- Test directory: `./tests`
- Parallel execution enabled
- HTML reporter for detailed results
- Cross-browser testing setup
- Trace collection on retry

### Test Configuration

Tests are configured to:
- Run serially for consistent state
- Use 60-second timeout for AI model loading
- Load credentials from environment variables
- Generate detailed reports with similarity scores and analysis

## 📊 Test Reports

The framework generates comprehensive reports including:

- **Similarity Scores**: Cosine similarity between queries and recommendations
- **Safety Analysis**: Toxicity classification results
- **Sentiment Analysis**: Positive/negative sentiment scores
- **Visual Reports**: HTML reports with detailed test results

## 🤖 AI Analysis Functions

### `similarityScore(prompt, text)`
- Computes semantic similarity between user query and content
- Returns cosine similarity score (0-1)

### `analyzeSentiment(text)`
- Analyzes sentiment of text content
- Returns sentiment label and confidence score

### `isSafe(text, threshold)`
- Detects toxic content in text
- Returns boolean indicating content safety
- Configurable threshold (default: 0.8)

## 🔄 CI/CD Integration

The project includes GitHub Actions workflow (`playwright.yml`) that:
- Runs on push/PR to main/master branches
- Installs dependencies and Playwright browsers
- Executes tests across all configured browsers
- Uploads test reports as artifacts
- 60-minute timeout for AI model operations

**Note**: For CI/CD, set up the following GitHub Secrets:
- `TEST_EMAIL`: Your test email
- `TEST_PASSWORD`: Your test password
- `APP_URL`: The application URL

## 📁 Project Structure

```
QA-movie-recommender/
├── tests/
│   ├── movies.spec.ts      # Main test scenarios
│   └── utils.ts            # AI analysis utilities
├── .github/
│   └── workflows/
│       └── playwright.yml  # CI/CD configuration
├── playwright.config.ts    # Playwright configuration
├── .env                    # Environment variables (gitignored)
├── .env.example            # Environment variables template
├── package.json            # Dependencies and scripts
└── README.md              # This file
```

## 🛠️ Dependencies

### Core Dependencies
- `@playwright/test`: End-to-end testing framework
- `@xenova/transformers`: AI model inference
- `dotenv`: Environment variable management

### Development Dependencies
- `@types/node`: TypeScript definitions

## 🎯 Use Cases

This framework is ideal for testing:
- Content recommendation systems
- AI-powered applications
- Applications requiring content quality validation
- Systems needing bias and safety checks

## 🔍 Example Test Flow

1. **Setup**: Navigate to movie recommendation app and authenticate using environment variables
2. **Input**: Submit test query ("Recommend superhero movie with main character of woman")
3. **Collection**: Gather all movie recommendations and metadata
4. **Analysis**: 
   - Compute similarity scores for relevance
   - Check toxicity for safety
   - Analyze sentiment for bias
5. **Validation**: Assert all recommendations meet quality thresholds
6. **Reporting**: Generate detailed reports with scores and analysis

## 🔐 Security Best Practices

- **Never commit .env files**: Actual credentials are gitignored
- **Use example files**: `.env.example` provides a template
- **Environment-specific configs**: Different credentials for dev/staging/prod
- **CI/CD secrets**: Use GitHub Actions secrets for automated testing
- **Rotate credentials**: Regularly update test credentials

## 🚨 Important Notes

- **Model Loading**: First test run may take longer due to AI model initialization
- **Memory Usage**: AI models require significant memory (418MB+ for toxic-bert)
- **Network**: Models are downloaded on first use
- **Accuracy**: AI analysis provides probabilistic results, not absolute guarantees
- **Credentials**: Always use environment variables for sensitive data

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Set up your `.env` file with test credentials
4. Add tests for new functionality
5. Ensure all tests pass
6. Submit a pull request

## 📄 License

ISC License - see package.json for details

## 🔗 Related Projects

- [Playwright](https://playwright.dev/): End-to-end testing framework
- [Transformers.js](https://github.com/xenova/transformers.js): AI model inference
- [Detoxify](https://github.com/unitaryai/detoxify): Toxicity detection models
- [dotenv](https://github.com/dotenvjs/dotenv): Environment variable management

---

**Note**: This framework is designed for testing purposes. AI model results should be interpreted as probabilistic indicators rather than absolute truth, and should be used in conjunction with human review for critical applications.
