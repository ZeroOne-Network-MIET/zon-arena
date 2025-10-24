import axios from "axios";
import logger from "../config/logger";

export interface Judge0Submission {
  source_code: string;
  language_id: number;
  stdin?: string;
  expected_output?: string;
  cpu_time_limit?: number;
  memory_limit?: number;
}

export interface Judge0Result {
  token: string;
  status: {
    id: number;
    description: string;
  };
  stdout?: string;
  stderr?: string;
  compile_output?: string;
  message?: string;
  time?: string;
  memory?: number;
}

// Language mappings for Judge0
export const LANGUAGE_MAP: { [key: string]: number } = {
  "c": 50,           // C (GCC 9.2.0)
  "cpp": 54,         // C++ (GCC 9.2.0)
  "java": 62,        // Java (OpenJDK 13.0.1)
  "python": 71,      // Python (3.8.1)
  "python3": 71,     // Python (3.8.1)
  "javascript": 63,  // JavaScript (Node.js 12.14.0)
  "typescript": 74,  // TypeScript (3.7.4)
  "go": 60,          // Go (1.13.5)
  "rust": 73,        // Rust (1.40.0)
  "kotlin": 78,      // Kotlin (1.3.70)
  "swift": 83,       // Swift (5.2.3)
  "php": 68,         // PHP (7.4.1)
  "ruby": 72,        // Ruby (2.7.0)
  "csharp": 51,      // C# (Mono 6.6.0.161)
  "scala": 81,       // Scala (2.13.2)
};

// Status mappings
export const STATUS_MAP: { [key: number]: string } = {
  1: "Pending",           // In Queue
  2: "Running",           // Processing
  3: "Accepted",          // Accepted
  4: "Wrong Answer",      // Wrong Answer
  5: "Time Limit Exceeded", // Time Limit Exceeded
  6: "Compilation Error", // Compilation Error
  7: "Runtime Error",     // Runtime Error (SIGSEGV)
  8: "Runtime Error",     // Runtime Error (SIGXFSZ)
  9: "Runtime Error",     // Runtime Error (SIGFPE)
  10: "Runtime Error",    // Runtime Error (SIGABRT)
  11: "Runtime Error",    // Runtime Error (NZEC)
  12: "Runtime Error",    // Runtime Error (Other)
  13: "Internal Error",   // Internal Error
  14: "Exec Format Error" // Exec Format Error
};

class Judge0Service {
  private baseURL: string;
  private apiKey?: string;

  constructor() {
    this.baseURL = process.env.JUDGE0_BASE_URL || "http://localhost:2358";
    this.apiKey = process.env.JUDGE0_API_KEY;
  }

  private getHeaders() {
    const headers: any = {
      "Content-Type": "application/json",
    };
    
    if (this.apiKey) {
      headers["X-RapidAPI-Key"] = this.apiKey;
    }
    
    return headers;
  }

  async submitCode(submission: Judge0Submission): Promise<string> {
    try {
      const response = await axios.post(
        `${this.baseURL}/submissions`,
        submission,
        {
          headers: this.getHeaders(),
          params: { base64_encoded: false, wait: false }
        }
      );

      logger.info("Code submitted to Judge0", { token: response.data.token });
      return response.data.token;
    } catch (error: any) {
      logger.error("Error submitting code to Judge0", { error: error.message });
      throw new Error(`Judge0 submission failed: ${error.message}`);
    }
  }

  async getResult(token: string): Promise<Judge0Result> {
    try {
      const response = await axios.get(
        `${this.baseURL}/submissions/${token}`,
        {
          headers: this.getHeaders(),
          params: { base64_encoded: false }
        }
      );

      return response.data;
    } catch (error: any) {
      logger.error("Error getting result from Judge0", { token, error: error.message });
      throw new Error(`Judge0 result fetch failed: ${error.message}`);
    }
  }

  async submitAndWait(
    submission: Judge0Submission,
    maxWaitTime: number = 10000
  ): Promise<Judge0Result> {
    try {
      const response = await axios.post(
        `${this.baseURL}/submissions`,
        submission,
        {
          headers: this.getHeaders(),
          params: { 
            base64_encoded: false, 
            wait: true,
            cpu_time_limit: submission.cpu_time_limit || 2,
            memory_limit: submission.memory_limit || 128000
          },
          timeout: maxWaitTime
        }
      );

      return response.data;
    } catch (error: any) {
      logger.error("Error in Judge0 submit and wait", { error: error.message });
      throw new Error(`Judge0 execution failed: ${error.message}`);
    }
  }

  getLanguageId(language: string): number {
    const langId = LANGUAGE_MAP[language.toLowerCase()];
    if (!langId) {
      throw new Error(`Unsupported language: ${language}`);
    }
    return langId;
  }

  mapStatus(statusId: number): string {
    return STATUS_MAP[statusId] || "Unknown";
  }

  async getSystemInfo(): Promise<any> {
    try {
      const response = await axios.get(
        `${this.baseURL}/system_info`,
        { headers: this.getHeaders() }
      );
      return response.data;
    } catch (error: any) {
      logger.error("Error getting Judge0 system info", { error: error.message });
      throw new Error(`Judge0 system info failed: ${error.message}`);
    }
  }

  async getLanguages(): Promise<any[]> {
    try {
      const response = await axios.get(
        `${this.baseURL}/languages`,
        { headers: this.getHeaders() }
      );
      return response.data;
    } catch (error: any) {
      logger.error("Error getting Judge0 languages", { error: error.message });
      throw new Error(`Judge0 languages fetch failed: ${error.message}`);
    }
  }
}

export default new Judge0Service();
