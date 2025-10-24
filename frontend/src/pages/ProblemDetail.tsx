import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container,
  Card,
  CardContent,
  Typography,
  Chip,
  Box,
  Button,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  CircularProgress,
  Alert,
  Tabs,
  Tab,
  Divider,
  Paper,
} from '@mui/material';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import SendIcon from '@mui/icons-material/Send';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import CodeEditor from '../components/CodeEditor';
import Navbar from '../components/Navbar';
import problemService from '../services/problemService';
import type { TestCase } from '../services/problemService';
import submissionService from '../services/submissionService';
import type { Submission } from '../services/submissionService';
import { useAuth } from '../contexts/AuthContext';
import { DEFAULT_CODE_TEMPLATES, LANGUAGE_OPTIONS } from '../types';
import type { Problem } from '../types';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

const TabPanel: React.FC<TabPanelProps> = ({ children, value, index, ...other }) => {
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`problem-tabpanel-${index}`}
      aria-labelledby={`problem-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ pt: 3 }}>{children}</Box>}
    </div>
  );
};

const ProblemDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const [problem, setProblem] = useState<Problem | null>(null);
  const [testCases, setTestCases] = useState<TestCase[]>([]);
  const [code, setCode] = useState<string>('');
  const [language, setLanguage] = useState<string>('python');
  const [loading, setLoading] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [result, setResult] = useState<Submission | null>(null);
  const [error, setError] = useState<string>('');
  const [tabValue, setTabValue] = useState(0);

  useEffect(() => {
    if (id) {
      fetchProblemData();
    }
  }, [id]);

  useEffect(() => {
    // Set default code template when language changes
    setCode(DEFAULT_CODE_TEMPLATES[language] || '');
  }, [language]);

  const fetchProblemData = async () => {
    try {
      setLoading(true);
      const problemData = await problemService.getProblemById(Number(id));
      const testCasesData = await problemService.getTestCases(Number(id), false);
      
      setProblem(problemData);
      setTestCases(testCasesData.filter(tc => tc.is_sample));
      setCode(DEFAULT_CODE_TEMPLATES[language] || '');
    } catch (error) {
      console.error('Failed to fetch problem:', error);
      setError('Failed to load problem. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (!code.trim()) {
      setError('Please write some code before submitting');
      return;
    }

    setSubmitting(true);
    setError('');
    setResult(null);

    try {
      const submission = await submissionService.submitCode({
        problem_id: Number(id),
        code,
        language,
      });

      // Poll for result
      const finalResult = await submissionService.pollSubmissionResult(submission.id);
      setResult(finalResult);
      setTabValue(2); // Switch to results tab
    } catch (err: any) {
      setError(err.response?.data?.message || 'Submission failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const getDifficultyColor = (diff: string) => {
    switch (diff) {
      case 'Easy':
        return 'success';
      case 'Medium':
        return 'warning';
      case 'Hard':
        return 'error';
      default:
        return 'default';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Accepted':
        return 'success';
      case 'Wrong Answer':
        return 'error';
      case 'Time Limit Exceeded':
        return 'warning';
      case 'Runtime Error':
        return 'error';
      case 'Compilation Error':
        return 'error';
      default:
        return 'info';
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
        <CircularProgress />
      </Box>
    );
  }

  if (!problem) {
    return (
      <Box>
        <Navbar isLoggedIn={isAuthenticated} />
        <Container maxWidth="lg" sx={{ mt: 4 }}>
          <Alert severity="error">Problem not found</Alert>
        </Container>
      </Box>
    );
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Navbar isLoggedIn={isAuthenticated} />
      <Container maxWidth="xl" sx={{ mt: 3, mb: 4, flexGrow: 1 }}>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/problems')}
          sx={{ mb: 2 }}
        >
          Back to Problems
        </Button>

        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', lg: 'row' }, gap: 3 }}>
          {/* Left Panel - Problem Description */}
          <Box sx={{ width: { xs: '100%', lg: '50%' } }}>
            <Card sx={{ height: 'calc(100vh - 200px)', overflow: 'auto' }}>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="h5" component="h1" fontWeight="bold">
                    {problem.title}
                  </Typography>
                  <Chip
                    label={problem.difficulty}
                    color={getDifficultyColor(problem.difficulty)}
                    size="small"
                  />
                </Box>

                <Tabs value={tabValue} onChange={(_, newValue) => setTabValue(newValue)}>
                  <Tab label="Description" />
                  <Tab label="Examples" />
                  <Tab label="Submissions" disabled={!result} />
                </Tabs>

                <TabPanel value={tabValue} index={0}>
                  <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap' }}>
                    {problem.description}
                  </Typography>
                </TabPanel>

                <TabPanel value={tabValue} index={1}>
                  {testCases.length > 0 ? (
                    testCases.map((tc, index) => (
                      <Paper key={tc.id} sx={{ p: 2, mb: 2, bgcolor: 'grey.50' }}>
                        <Typography variant="subtitle2" fontWeight="bold" gutterBottom>
                          Example {index + 1}
                        </Typography>
                        <Typography variant="body2" component="div">
                          <strong>Input:</strong>
                          <Box
                            component="pre"
                            sx={{
                              bgcolor: 'background.paper',
                              p: 1,
                              borderRadius: 1,
                              mt: 0.5,
                              fontSize: '0.875rem',
                              overflow: 'auto',
                            }}
                          >
                            {tc.input}
                          </Box>
                        </Typography>
                        <Typography variant="body2" component="div" sx={{ mt: 1 }}>
                          <strong>Expected Output:</strong>
                          <Box
                            component="pre"
                            sx={{
                              bgcolor: 'background.paper',
                              p: 1,
                              borderRadius: 1,
                              mt: 0.5,
                              fontSize: '0.875rem',
                              overflow: 'auto',
                            }}
                          >
                            {tc.expected_output}
                          </Box>
                        </Typography>
                      </Paper>
                    ))
                  ) : (
                    <Typography color="text.secondary">No sample test cases available</Typography>
                  )}
                </TabPanel>

                <TabPanel value={tabValue} index={2}>
                  {result && (
                    <Box>
                      <Alert severity={getStatusColor(result.status)} sx={{ mb: 2 }}>
                        <Typography variant="h6">{result.status}</Typography>
                      </Alert>

                      {result.result_details && (
                        <Box>
                          <Typography variant="body2" gutterBottom>
                            <strong>Test Cases Passed:</strong> {result.result_details.passedTestCases} /{' '}
                            {result.result_details.totalTestCases}
                          </Typography>
                          {result.runtime && (
                            <Typography variant="body2" gutterBottom>
                              <strong>Runtime:</strong> {result.runtime.toFixed(3)} seconds
                            </Typography>
                          )}
                          {result.memory_used && (
                            <Typography variant="body2" gutterBottom>
                              <strong>Memory:</strong> {(result.memory_used / 1024).toFixed(2)} MB
                            </Typography>
                          )}

                          <Divider sx={{ my: 2 }} />

                          {result.result_details.testResults?.map((testResult, index) => (
                            !testResult.isHidden && (
                              <Paper key={testResult.testCaseId} sx={{ p: 2, mb: 2, bgcolor: 'grey.50' }}>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                                  <Typography variant="subtitle2" fontWeight="bold">
                                    Test Case {index + 1}
                                  </Typography>
                                  <Chip
                                    label={testResult.status}
                                    size="small"
                                    color={getStatusColor(testResult.status)}
                                  />
                                </Box>
                                {testResult.stdout && (
                                  <Typography variant="body2" component="div">
                                    <strong>Output:</strong>
                                    <Box
                                      component="pre"
                                      sx={{
                                        bgcolor: 'background.paper',
                                        p: 1,
                                        borderRadius: 1,
                                        mt: 0.5,
                                        fontSize: '0.75rem',
                                        overflow: 'auto',
                                      }}
                                    >
                                      {testResult.stdout}
                                    </Box>
                                  </Typography>
                                )}
                                {testResult.stderr && (
                                  <Typography variant="body2" component="div" sx={{ mt: 1 }}>
                                    <strong>Error:</strong>
                                    <Box
                                      component="pre"
                                      sx={{
                                        bgcolor: 'error.light',
                                        color: 'error.contrastText',
                                        p: 1,
                                        borderRadius: 1,
                                        mt: 0.5,
                                        fontSize: '0.75rem',
                                        overflow: 'auto',
                                      }}
                                    >
                                      {testResult.stderr}
                                    </Box>
                                  </Typography>
                                )}
                              </Paper>
                            )
                          ))}
                        </Box>
                      )}
                    </Box>
                  )}
                </TabPanel>
              </CardContent>
            </Card>
          </Box>

          {/* Right Panel - Code Editor */}
          <Box sx={{ width: { xs: '100%', lg: '50%' } }}>
            <Card sx={{ height: '100%' }}>
              <CardContent>
                <Box sx={{ display: 'flex', gap: 2, mb: 2, alignItems: 'center' }}>
                  <FormControl size="small" sx={{ minWidth: 150 }}>
                    <InputLabel>Language</InputLabel>
                    <Select
                      value={language}
                      onChange={(e) => setLanguage(e.target.value)}
                      label="Language"
                    >
                      {LANGUAGE_OPTIONS.map((lang) => (
                        <MenuItem key={lang.value} value={lang.value}>
                          {lang.label}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>

                  <Box sx={{ flexGrow: 1 }} />

                  <Button
                    variant="outlined"
                    startIcon={<PlayArrowIcon />}
                    onClick={handleSubmit}
                    disabled={submitting || !isAuthenticated}
                  >
                    Run
                  </Button>

                  <Button
                    variant="contained"
                    startIcon={<SendIcon />}
                    onClick={handleSubmit}
                    disabled={submitting || !isAuthenticated}
                  >
                    {submitting ? 'Submitting...' : 'Submit'}
                  </Button>
                </Box>

                {error && (
                  <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
                    {error}
                  </Alert>
                )}

                {!isAuthenticated && (
                  <Alert severity="info" sx={{ mb: 2 }}>
                    Please login to submit your solution
                  </Alert>
                )}

                <CodeEditor
                  language={language === 'python' || language === 'python3' ? 'python' : language}
                  value={code}
                  onChange={(value) => setCode(value || '')}
                  theme="vs-dark"
                  height="calc(100vh - 350px)"
                />

                {submitting && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 2 }}>
                    <CircularProgress size={20} />
                    <Typography variant="body2" color="text.secondary">
                      Running your code against test cases...
                    </Typography>
                  </Box>
                )}
              </CardContent>
            </Card>
          </Box>
        </Box>
      </Container>
    </Box>
  );
};

export default ProblemDetail;
