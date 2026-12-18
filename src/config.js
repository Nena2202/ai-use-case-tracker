// App-wide constants. Edit GITHUB_REPO_URL once the GitHub repository exists.
export const GITHUB_REPO_URL = 'https://github.com/YOUR-GITHUB-USERNAME/ai-use-case-tracker'

// Demo manager shown on the login page so the grader can test both roles.
// Create this account by signing up in the app, then set its role to
// 'manager' in Supabase (see README, "Demo manager").
export const DEMO_MANAGER = {
  email: 'manager@usecase-tracker.dev',
  password: 'DemoManager2026!',
}

// Must match the CHECK constraint on use_cases.ai_tool
export const AI_TOOLS = ['ChatGPT', 'Claude', 'Copilot', 'Gemini', 'Other']

// Must match the CHECK constraint on use_cases.status
export const STATUSES = ['Idea', 'Testing', 'In use', 'Rejected']
