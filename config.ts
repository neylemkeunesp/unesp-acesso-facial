
// Centralized configuration to ensure values work even if .env is missing in cloud build
export const CONFIG = {
    // Use the environment variable if available, otherwise fallback to the hardcoded string
    GOOGLE_SCRIPT_URL: import.meta.env.VITE_GOOGLE_SCRIPT_URL || 'https://script.google.com/macros/s/AKfycbwREr3byimaW_Pr4ZSJv37dIXrm9bN7XStXZ7K5QPcxoOR4z9gWsB5IujkFY1_VQhBT/exec',

    // Use the environment variable if available, otherwise fallback to the hardcoded string
    GEMINI_API_KEY: import.meta.env.GEMINI_API_KEY || 'AIzaSyC0Jbxg7dth2vABip7AMQhSJeqJCMQAo6A'
};
