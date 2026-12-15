import React, { useState, useEffect, useRef } from 'react';
import { 
  BookOpen, 
  Network, 
  HelpCircle, 
  Layers, 
  MessageSquare, 
  Sparkles, 
  CheckCircle, 
  AlertCircle,
  Cpu,
  FileText,
  UploadCloud,
  Loader2,
  Mic,
  Square,
  Gamepad2,
  Award,
  Clock
} from 'lucide-react';
import MindMap from './components/MindMap';
import StudyGuide from './components/StudyGuide';
import Flashcards from './components/Flashcards';
import Quiz from './components/Quiz';
import Chat from './components/Chat';
import MatchGame from './components/MatchGame';
import EssayGrader from './components/EssayGrader';
import PomodoroTimer from './components/PomodoroTimer';
import { MOCK_STUDY_PACKAGE, MOCK_CHAT_REPLY } from './utils/mockData';

const API_BASE = (import.meta.env.VITE_API_BASE || "http://localhost:5000").replace(/\/+$/, "");

async function parseJsonSafely(res) {
  try {
    return await res.json();
  } catch {
    return null;
  }
}

const DEFAULT_COURSES = [{ id: 'default', name: 'Default Notebook' }];

function safeStorageSet(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch (err) {
    console.warn(`Failed to persist "${key}" to localStorage`, err);
  }
}

function safeStorageRemove(key) {
  try {
    localStorage.removeItem(key);
  } catch (err) {
    console.warn(`Failed to remove "${key}" from localStorage`, err);
  }
}

function loadSavedCourses() {
  try {
    const parsed = JSON.parse(localStorage.getItem('study_courses'));
    if (!Array.isArray(parsed)) return DEFAULT_COURSES;
    const valid = parsed.filter(c => c && typeof c.id === 'string' && c.id && typeof c.name === 'string' && c.name.trim());
    return valid.length > 0 ? valid : DEFAULT_COURSES;
  } catch {
    return DEFAULT_COURSES;
  }
}

export default function App() {
  const [isDemoMode, setIsDemoMode] = useState(false);
  
  // Course notebooks list state
  const [courses, setCourses] = useState(loadSavedCourses);
  const [activeCourseId, setActiveCourseId] = useState(() => {
    const saved = localStorage.getItem('study_active_course_id');
    const initialCourses = loadSavedCourses();
    if (saved && initialCourses.some(c => c.id === saved)) {
      return saved;
    }
    return initialCourses[0].id;
  });

  const [notes, setNotes] = useState('');
  const [isConfigured, setIsConfigured] = useState(null);
  const [activeTab, setActiveTab] = useState(() => localStorage.getItem('study_active_tab') || 'guide');
  const [chatMessages, setChatMessages] = useState([]);
  const [isChatGenerating, setIsChatGenerating] = useState(false);
  
  // Structured generated data
  const [generatedData, setGeneratedData] = useState({
    mindmap: null,
    guide: null,
    flashcards: null,
    quiz: null
  });

  // Global loading states
  const [loading, setLoading] = useState({
    isGenerating: false,
    taskName: '',
    error: ''
  });

  // Advanced States
  const [pdfLoading, setPdfLoading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  
  // Dictation States
  const [isRecording, setIsRecording] = useState(false);
  const recorderRef = useRef(null);
  const streamRef = useRef(null);

  // Track which course ID has finished loading in state so save effects never overwrite a newly selected notebook with stale state
  const [loadedCourseId, setLoadedCourseId] = useState(null);
  const activeCourseIdRef = useRef(activeCourseId);

  // Sync notebooks metadata
  useEffect(() => {
    safeStorageSet('study_courses', JSON.stringify(courses));
  }, [courses]);

  useEffect(() => {
    safeStorageSet('study_active_tab', activeTab);
  }, [activeTab]);

  // Load state when active notebook changes
  useEffect(() => {
    activeCourseIdRef.current = activeCourseId;
    safeStorageSet('study_active_course_id', activeCourseId);
    
    setNotes(localStorage.getItem(`study_notes_${activeCourseId}`) || '');
    
    try {
      setGeneratedData(JSON.parse(localStorage.getItem(`study_generated_data_${activeCourseId}`)) || {
        mindmap: null,
        guide: null,
        flashcards: null,
        quiz: null
      });
    } catch {
      setGeneratedData({ mindmap: null, guide: null, flashcards: null, quiz: null });
    }
    
    try {
      setChatMessages(JSON.parse(localStorage.getItem(`study_chat_messages_${activeCourseId}`)) || []);
    } catch {
      setChatMessages([]);
    }

    setLoadedCourseId(activeCourseId);
  }, [activeCourseId]);

  // Sync state modifications to current active course ID
  useEffect(() => {
    if (activeCourseId && loadedCourseId === activeCourseId) {
      safeStorageSet(`study_notes_${activeCourseId}`, notes);
    }
  }, [notes, activeCourseId, loadedCourseId]);

  useEffect(() => {
    if (activeCourseId && loadedCourseId === activeCourseId) {
      safeStorageSet(`study_generated_data_${activeCourseId}`, JSON.stringify(generatedData));
    }
  }, [generatedData, activeCourseId, loadedCourseId]);

  useEffect(() => {
    if (activeCourseId && loadedCourseId === activeCourseId) {
      safeStorageSet(`study_chat_messages_${activeCourseId}`, JSON.stringify(chatMessages));
    }
  }, [chatMessages, activeCourseId, loadedCourseId]);

  // Notebook modifiers
  const handleCreateCourse = () => {
    const name = prompt("Enter a name for the new notebook:");
    if (!name || !name.trim()) return;
    
    const newCourse = {
      id: `course_${Date.now()}`,
      name: name.trim()
    };
    
    setCourses(prev => [...prev, newCourse]);
    setActiveCourseId(newCourse.id);
  };

  const handleDeleteCourse = (idToDelete) => {
    if (courses.length <= 1) return;
    if (!confirm("Are you sure you want to delete this notebook and all its study material?")) return;
    
    const remaining = courses.filter(c => c.id !== idToDelete);
    setCourses(remaining.length > 0 ? remaining : DEFAULT_COURSES);
    
    safeStorageRemove(`study_notes_${idToDelete}`);
    safeStorageRemove(`study_generated_data_${idToDelete}`);
    safeStorageRemove(`study_chat_messages_${idToDelete}`);
    safeStorageRemove(`study_reviews_${idToDelete}`);
    
    if (activeCourseId === idToDelete) {
      setActiveCourseId((remaining[0] || DEFAULT_COURSES[0]).id);
    }
  };

  const stopActiveMediaStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      if (recorderRef.current && recorderRef.current.state !== 'inactive') {
        try {
          recorderRef.current.onstop = null;
          recorderRef.current.stop();
        } catch {
          // Ignore recorder shutdown errors on unmount
        }
      }
      recorderRef.current = null;
      stopActiveMediaStream();
    };
  }, []);

  // Dictation voice recorder
  const startRecording = async () => {
    if (isRecording || pdfLoading || loading.isGenerating) return;
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setLoading(prev => ({ ...prev, error: "Voice recording is not supported in this browser or context." }));
      return;
    }

    let stream = null;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const recorder = new MediaRecorder(stream);
      const chunks = [];
      
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          chunks.push(e.data);
        }
      };

      recorder.onstop = async () => {
        stopActiveMediaStream();
        recorderRef.current = null;
        const mimeType = recorder.mimeType || chunks[0]?.type || 'audio/webm';
        const audioBlob = new Blob(chunks, { type: mimeType });
        if (audioBlob.size === 0) {
          setLoading(prev => ({ ...prev, error: "No audio was captured. Please try speaking again." }));
          return;
        }
        const ext = mimeType.includes('ogg') ? 'ogg' : mimeType.includes('mp4') ? 'mp4' : mimeType.includes('wav') ? 'wav' : 'webm';
        
        setPdfLoading(true); 
        setLoading(prev => ({ ...prev, error: "" }));

        const formData = new FormData();
        formData.append("file", audioBlob, `recording.${ext}`);

        try {
          const res = await fetch(`${API_BASE}/api/transcribe-audio`, {
            method: "POST",
            body: formData
          });

          const data = await parseJsonSafely(res);
          if (!res.ok) {
            throw new Error(data?.error || `Failed to transcribe audio (HTTP ${res.status}).`);
          }

          if (!data?.text) {
            throw new Error("Could not transcribe any audio content.");
          }

          setNotes(prev => prev ? `${prev}\n\n${data.text}` : data.text);
        } catch (err) {
          console.error(err);
          setLoading(prev => ({ ...prev, error: err.message || "Failed to transcribe audio." }));
        } finally {
          setPdfLoading(false);
        }
      };

      recorder.start();
      recorderRef.current = recorder;
      setIsRecording(true);
    } catch (err) {
      console.error("Recording failed to start", err);
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
      streamRef.current = null;
      recorderRef.current = null;
      setIsRecording(false);
      setLoading(prev => ({ ...prev, error: "Microphone access denied or audio device not found." }));
    }
  };

  const stopRecording = () => {
    if (recorderRef.current && isRecording) {
      if (recorderRef.current.state !== 'inactive') {
        recorderRef.current.stop();
      }
      stopActiveMediaStream();
      setIsRecording(false);
    }
  };

  // Sample notes for user convenience
  const sampleNotes = `Photosynthesis is a vital biological process used by plants, algae, and certain bacteria to harness energy from sunlight and turn it into chemical energy.

The process takes place in the chloroplasts, which are specialized organelles found in plant cells. Chloroplasts contain chlorophyll, a green pigment that absorbs light energy (specifically blue and red wavelengths, while reflecting green).

Photosynthesis occurs in two main stages:
1. Light-Dependent Reactions: These occur in the thylakoid membranes of the chloroplasts. Chlorophyll absorbs light energy, which is used to split water molecules (photolysis) into oxygen, protons, and electrons. Oxygen is released as a byproduct. The energy from light is converted into chemical energy stored in ATP (Adenosine Triphosphate) and NADPH (Nicotinamide Adenine Dinucleotide Phosphate).
2. The Calvin Cycle (Light-Independent Reactions): These occur in the stroma (the fluid-filled space outside the thylakoid membranes). The plant takes in Carbon Dioxide (CO2) from the atmosphere. Using the energy from ATP and NADPH generated in the first stage, CO2 is fixed and converted into glucose (a 6-carbon sugar) through a series of enzyme-catalyzed reactions. This chemical energy is used by the plant for growth and respiration.

The general chemical equation representing photosynthesis is:
6CO2 + 6H2O + Light Energy -> C6H12O6 + 6O2`;

  // Check backend config status on mount
  useEffect(() => {
    checkConfigStatus();
  }, []);

  const checkConfigStatus = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/config-status`);
      const data = await parseJsonSafely(res);
      setIsConfigured(Boolean(res.ok && data?.status === 'configured'));
    } catch (err) {
      console.error("Backend unreachable", err);
      setIsConfigured(false); // Fallback to missing key/offline panel
    }
  };

  // Handle PDF text extraction
  const handlePdfUpload = async (file) => {
    if (!file) return;
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      setLoading(prev => ({ ...prev, error: "Only PDF files are supported." }));
      return;
    }

    setPdfLoading(true);
    setLoading(prev => ({ ...prev, error: "" }));

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch(`${API_BASE}/api/parse-pdf`, {
        method: "POST",
        body: formData
      });

      const data = await parseJsonSafely(res);
      if (!res.ok) {
        throw new Error(data?.error || `Failed to extract text from PDF (HTTP ${res.status}).`);
      }

      if (!data?.text) {
        throw new Error("No readable text found in PDF.");
      }

      setNotes(data.text);
    } catch (err) {
      console.error(err);
      setLoading(prev => ({ ...prev, error: err.message || "Failed to parse PDF." }));
    } finally {
      setPdfLoading(false);
    }
  };

  // Handle Mind Map Concept Deep Dive expansion
  const handleExpandConcept = async (conceptId, conceptLabel) => {
    if (loading.isGenerating) return;

    setLoading({
      isGenerating: true,
      taskName: `Performing Deep Dive on "${conceptLabel}"...`,
      error: ''
    });

    if (isDemoMode) {
      setTimeout(() => {
        setGeneratedData(prev => {
          if (!prev || !prev.mindmap) return prev;
          const mergedNodes = [...prev.mindmap.nodes];
          const mergedEdges = [...prev.mindmap.edges];
          const newId = `n-dive-${Date.now()}`;
          mergedNodes.push({
            id: newId,
            label: `${conceptLabel} Detail`,
            type: "detail",
            description: `Expanded sub-details for the concept of ${conceptLabel}.`
          });
          mergedEdges.push({ source: conceptId, target: newId });
          return {
            ...prev,
            mindmap: {
              nodes: mergedNodes,
              edges: mergedEdges
            }
          };
        });
        setLoading({
          isGenerating: false,
          taskName: '',
          error: ''
        });
      }, 600);
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/api/expand-concept`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notes, conceptId, conceptLabel })
      });

      const expansionData = await parseJsonSafely(res);
      if (!res.ok) {
        throw new Error(expansionData?.error || `Failed to expand concept "${conceptLabel}" (HTTP ${res.status}).`);
      }
      if (!expansionData) {
        throw new Error(`Received invalid JSON when expanding "${conceptLabel}".`);
      }

      const targetCourseId = activeCourseIdRef.current;
      const newNodes = Array.isArray(expansionData.nodes) ? expansionData.nodes : [];
      const newEdges = Array.isArray(expansionData.edges) ? expansionData.edges : [];

      const mergeMindmap = (prev) => {
        if (!prev || !prev.mindmap) return prev;

        const existingNodes = Array.isArray(prev.mindmap.nodes) ? prev.mindmap.nodes : [];
        const existingEdges = Array.isArray(prev.mindmap.edges) ? prev.mindmap.edges : [];

        const mergedNodes = [...existingNodes];
        newNodes.forEach(node => {
          if (node && node.id && !mergedNodes.some(n => n.id === node.id)) {
            mergedNodes.push(node);
          }
        });

        const mergedEdges = [...existingEdges];
        newEdges.forEach(edge => {
          if (edge && edge.source && edge.target && !mergedEdges.some(e => e.source === edge.source && e.target === edge.target)) {
            mergedEdges.push(edge);
          }
        });

        return {
          ...prev,
          mindmap: {
            nodes: mergedNodes,
            edges: mergedEdges
          }
        };
      };

      if (activeCourseIdRef.current === targetCourseId) {
        setGeneratedData(mergeMindmap);
      } else {
        try {
          const stored = JSON.parse(localStorage.getItem(`study_generated_data_${targetCourseId}`));
          const updated = mergeMindmap(stored);
          if (updated) {
            safeStorageSet(`study_generated_data_${targetCourseId}`, JSON.stringify(updated));
          }
        } catch {
          // Ignore malformed stored state for background notebook
        }
      }

      setLoading({
        isGenerating: false,
        taskName: '',
        error: ''
      });
    } catch (err) {
      console.error(err);
      setLoading({
        isGenerating: false,
        taskName: '',
        error: err.message || `Failed to expand concept "${conceptLabel}".`
      });
    }
  };

  // Generate all materials in parallel
  const handleGenerate = async () => {
    if (!notes.trim()) {
      setLoading(prev => ({ ...prev, error: "Please enter study notes first." }));
      return;
    }

    setLoading({
      isGenerating: true,
      taskName: 'Analyzing text & generating study companion...',
      error: ''
    });

    setGeneratedData({
      mindmap: null,
      guide: null,
      flashcards: null,
      quiz: null
    });
    setChatMessages([]);

    const targetCourseId = activeCourseIdRef.current;

    if (isDemoMode) {
      setTimeout(() => {
        const demoPackage = {
          mindmap: MOCK_STUDY_PACKAGE.mindmap,
          guide: MOCK_STUDY_PACKAGE.guide,
          flashcards: MOCK_STUDY_PACKAGE.flashcards,
          quiz: MOCK_STUDY_PACKAGE.quiz
        };
        if (activeCourseIdRef.current === targetCourseId) {
          setGeneratedData(demoPackage);
          setActiveTab('guide');
        } else {
          safeStorageSet(`study_generated_data_${targetCourseId}`, JSON.stringify(demoPackage));
        }
        setLoading({
          isGenerating: false,
          taskName: '',
          error: ''
        });
      }, 700);
      return;
    }

    try {
      setLoading(prev => ({ ...prev, taskName: 'Crafting mind maps, study guides, flashcards & quizzes in a single query...' }));
      
      const res = await fetch(`${API_BASE}/api/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notes, type: 'all' })
      });

      const packageData = await parseJsonSafely(res);
      if (!res.ok) {
        throw new Error(packageData?.error || `Failed to generate study companion (HTTP ${res.status}).`);
      }
      if (!packageData) {
        throw new Error("Received invalid JSON from study material generator.");
      }

      const nextData = {
        mindmap: packageData.mindmap ?? null,
        guide: packageData.guide ?? null,
        flashcards: packageData.flashcards ?? null,
        quiz: packageData.quiz ?? null
      };

      if (activeCourseIdRef.current === targetCourseId) {
        setGeneratedData(nextData);
        setActiveTab('guide');
      } else {
        safeStorageSet(`study_generated_data_${targetCourseId}`, JSON.stringify(nextData));
      }
      
      setLoading({
        isGenerating: false,
        taskName: '',
        error: ''
      });
    } catch (err) {
      console.error(err);
      setLoading({
        isGenerating: false,
        taskName: '',
        error: err.message || "An error occurred during content generation."
      });
    }
  };

  // Handle chatbot messages
  const handleSendMessage = async (text) => {
    const newUserMessage = { role: 'user', content: text };
    const updatedMessages = [...chatMessages, newUserMessage];
    setChatMessages(updatedMessages);
    setIsChatGenerating(true);

    if (isDemoMode) {
      setTimeout(() => {
        setChatMessages(prev => [...prev, { role: 'assistant', content: MOCK_CHAT_REPLY }]);
        setIsChatGenerating(false);
      }, 600);
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          notes,
          messages: updatedMessages
        })
      });

      const data = await parseJsonSafely(res);
      if (!res.ok) {
        throw new Error(data?.error || `Failed to get response from AI Tutor (HTTP ${res.status}).`);
      }

      setChatMessages(prev => [...prev, { role: 'assistant', content: data?.reply || "No response returned by tutor." }]);
    } catch (err) {
      console.error(err);
      setChatMessages(prev => [...prev, { 
        role: 'assistant', 
        content: `⚠️ **Error**: ${err.message || "Failed to connect to the tutor service."}` 
      }]);
    } finally {
      setIsChatGenerating(false);
    }
  };

  // Concept-clicked mindmap helper to pre-fill chat
  const handleAskAboutConcept = (conceptName) => {
    setActiveTab('chat');
    handleSendMessage(`Can you explain the concept of "${conceptName}" in more detail?`);
  };

  const isDataAvailable = generatedData.guide !== null;

  return (
    <div className="app-container">
      {/* Background neon blobs */}
      <div className="bg-glow-blobs">
        <div className="blob blob-1"></div>
        <div className="blob blob-2"></div>
        <div className="blob blob-3"></div>
      </div>

      {/* Header */}
      <header className="app-header">
        <div className="logo">
          <div className="logo-icon">
            <Sparkles size={18} style={{ color: '#fff' }} />
          </div>
          <span className="logo-text">OmniStudy AI</span>
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(255,255,255,0.03)', padding: '6px 12px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
            <span style={{ fontSize: '0.8rem', color: isDemoMode ? 'var(--secondary)' : 'var(--text-muted)', fontWeight: 600 }}>Demo Mode</span>
            <input 
              type="checkbox" 
              checked={isDemoMode}
              onChange={(e) => {
                const enabled = e.target.checked;
                setIsDemoMode(enabled);
                if (enabled && !notes.trim()) {
                  setNotes("Photosynthesis is a vital biological process used by plants to turn sunlight into chemical energy...");
                }
              }}
              style={{ cursor: 'pointer', accentColor: 'var(--secondary)' }}
            />
          </div>
          <div className={`api-status-badge ${isConfigured ? 'configured' : 'missing'}`}>
            <Cpu size={14} />
            {isConfigured === null ? "Checking Server..." : isConfigured ? "Gemini Active" : "Server Config Needed"}
          </div>
          <button className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.8rem' }} onClick={checkConfigStatus}>
            Refresh Status
          </button>
        </div>
      </header>

      {/* Main split screen */}
      <main className="main-content">
        
        {/* Left Side: Notes editor and control */}
        <section className="sidebar glass-panel" style={{ borderLeft: 'none', borderTop: 'none', borderBottom: 'none', borderRadius: '0' }}>
          
          {/* Course Selector Section */}
          <div className="sidebar-section" style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem', marginBottom: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Study Notebooks</span>
              <button 
                className="btn btn-secondary" 
                style={{ padding: '2px 8px', fontSize: '0.75rem', minHeight: 'auto' }}
                onClick={handleCreateCourse}
              >
                + New
              </button>
            </div>
            
            <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '4px' }}>
              {courses.map(course => (
                <div 
                  key={course.id}
                  onClick={() => setActiveCourseId(course.id)}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '8px',
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                    background: activeCourseId === course.id ? 'rgba(99, 102, 241, 0.15)' : 'rgba(255,255,255,0.02)',
                    border: activeCourseId === course.id ? '1px solid var(--primary)' : '1px solid var(--border-color)',
                    color: activeCourseId === course.id ? 'var(--text-primary)' : 'var(--text-secondary)',
                    transition: 'all 0.2s ease',
                    whiteSpace: 'nowrap',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  <FileText size={12} />
                  <span>{course.name}</span>
                  {courses.length > 1 && (
                    <span 
                      onClick={(e) => { e.stopPropagation(); handleDeleteCourse(course.id); }}
                      style={{ color: 'var(--text-muted)', paddingLeft: '4px', cursor: 'pointer' }}
                      title="Delete Notebook"
                    >
                      ×
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
          <div className="sidebar-section">
            <h3 className="sidebar-title">Study Material Input</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
              Upload your PDF notes or paste lecture slide transcripts to generate your dynamic study suite.
            </p>
          </div>

          {/* PDF Uploader Zone */}
          <div className="sidebar-section">
            <div 
              className={`file-upload-zone ${dragOver ? 'dragging' : ''}`}
              onDragOver={(e) => {
                e.preventDefault();
                if (!pdfLoading && !loading.isGenerating) {
                  setDragOver(true);
                }
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOver(false);
                if (pdfLoading || loading.isGenerating) return;
                if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                  handlePdfUpload(e.dataTransfer.files[0]);
                }
              }}
              onClick={() => document.getElementById('pdf-file-input').click()}
            >
              <input
                id="pdf-file-input"
                type="file"
                accept=".pdf"
                style={{ display: 'none' }}
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    handlePdfUpload(e.target.files[0]);
                  }
                  e.target.value = '';
                }}
                disabled={pdfLoading || loading.isGenerating}
              />
              
              {pdfLoading ? (
                <>
                  <Loader2 className="spinner" size={20} style={{ color: 'var(--primary)' }} />
                  <span className="file-upload-text" style={{ color: 'var(--primary)', fontWeight: 600 }}>Extracting PDF Text...</span>
                </>
              ) : (
                <>
                  <UploadCloud className="file-upload-icon" size={22} />
                  <span className="file-upload-text"><strong>Click to upload</strong> or drag PDF notes</span>
                </>
              )}
            </div>
          </div>

          <div className="sidebar-section" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
            <textarea
              className="input-text input-textarea"
              placeholder="Paste study text here or upload PDF/speak above..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              style={{ flex: 1 }}
              disabled={loading.isGenerating || pdfLoading || isRecording}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '6px', alignItems: 'center' }}>
              <button 
                className={`btn ${isRecording ? 'btn-danger' : 'btn-secondary'}`}
                style={{ padding: '6px 12px', fontSize: '0.75rem' }}
                onClick={isRecording ? stopRecording : startRecording}
                disabled={loading.isGenerating || pdfLoading}
              >
                {isRecording ? (
                  <>
                    <Square size={12} className="pulse" style={{ color: 'var(--danger)', marginRight: '4px' }} />
                    Stop Dictation
                  </>
                ) : (
                  <>
                    <Mic size={12} style={{ marginRight: '4px' }} />
                    Voice Dictate
                  </>
                )}
              </button>

              <button 
                className="btn btn-secondary" 
                style={{ padding: '6px 12px', fontSize: '0.75rem' }}
                onClick={() => setNotes(sampleNotes)}
                disabled={loading.isGenerating || pdfLoading || isRecording}
              >
                Insert Sample Notes
              </button>
            </div>
          </div>

          {loading.error && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', color: 'var(--danger)', fontSize: '0.85rem', background: 'rgba(239, 68, 68, 0.05)', padding: '10px 14px', borderRadius: '8px', border: '1px solid rgba(239, 68, 68, 0.1)' }}>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
                <AlertCircle size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
                <span>{loading.error}</span>
              </div>
              {(loading.error.includes("429") || loading.error.toLowerCase().includes("quota") || loading.error.toLowerCase().includes("rate limit")) && (
                <button 
                  className="btn btn-secondary" 
                  style={{ alignSelf: 'flex-start', padding: '4px 8px', fontSize: '0.75rem', minHeight: 'auto', background: 'rgba(239, 68, 68, 0.1)', borderColor: 'rgba(239, 68, 68, 0.2)', color: 'var(--text-primary)' }}
                  onClick={() => {
                    setIsDemoMode(true);
                    if (!notes.trim()) {
                      setNotes("Photosynthesis is a vital biological process used by plants to turn sunlight into chemical energy...");
                    }
                    setLoading(prev => ({ ...prev, error: "" }));
                  }}
                >
                  Switch to Demo Mode
                </button>
              )}
            </div>
          )}

          <button 
            className={`btn btn-primary ${(!notes.trim() || loading.isGenerating || (!isDemoMode && isConfigured === false)) ? 'btn-disabled' : ''}`}
            onClick={handleGenerate}
            disabled={!notes.trim() || loading.isGenerating || (!isDemoMode && isConfigured === false)}
            style={{ width: '100%', padding: '14px 20px' }}
          >
            <Sparkles size={16} />
            {loading.isGenerating ? "Analyzing & Generating..." : "Generate Study Material"}
          </button>
        </section>

        {/* Right Side: Tab Workspace */}
        <section className="workspace">
          {/* Tab Bar */}
          <div className="tab-bar">
            <button 
              className={`tab-button ${activeTab === 'guide' ? 'active' : ''}`}
              onClick={() => setActiveTab('guide')}
            >
              <BookOpen size={16} />
              Study Guide
            </button>
            <button 
              className={`tab-button ${activeTab === 'mindmap' ? 'active' : ''}`}
              onClick={() => setActiveTab('mindmap')}
            >
              <Network size={16} />
              Concept Mind Map
            </button>
            <button 
              className={`tab-button ${activeTab === 'flashcards' ? 'active' : ''}`}
              onClick={() => setActiveTab('flashcards')}
            >
              <Layers size={16} />
              Flashcards
            </button>
            <button 
              className={`tab-button ${activeTab === 'quiz' ? 'active' : ''}`}
              onClick={() => setActiveTab('quiz')}
            >
              <HelpCircle size={16} />
              Practice Quiz
            </button>
            <button 
              className={`tab-button ${activeTab === 'chat' ? 'active' : ''}`}
              onClick={() => setActiveTab('chat')}
            >
              <MessageSquare size={16} />
              AI Tutor Chat
            </button>
            <button 
              className={`tab-button ${activeTab === 'match' ? 'active' : ''}`}
              onClick={() => setActiveTab('match')}
            >
              <Gamepad2 size={16} />
              Match Game
            </button>
            <button 
              className={`tab-button ${activeTab === 'grader' ? 'active' : ''}`}
              onClick={() => setActiveTab('grader')}
            >
              <Award size={16} />
              Essay Grader
            </button>
            <button 
              className={`tab-button ${activeTab === 'pomodoro' ? 'active' : ''}`}
              onClick={() => setActiveTab('pomodoro')}
            >
              <Clock size={16} />
              Focus Timer
            </button>
          </div>

          {/* Workspace Views */}
          <div className="tab-content">
            
            {/* Global Loader Overlay */}
            {loading.isGenerating && (
              <div className="loading-overlay">
                <div className="spinner"></div>
                <div style={{ textAlign: 'center' }}>
                  <div className="loading-text">{loading.taskName}</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '6px' }}>Structured JSON data is being compiled by Gemini AI</div>
                </div>
              </div>
            )}

            {/* Config warning panel (if server offline or missing key while not in Demo Mode) */}
            {!isDemoMode && isConfigured === false && (
              <div className="api-setup-panel glass-panel">
                <div style={{ display: 'flex', justifyContent: 'center' }}>
                  <AlertCircle size={48} style={{ color: 'var(--warning)' }} />
                </div>
                <h3 className="api-setup-title">Gemini API Key Required</h3>
                <p className="api-setup-desc">
                  To power this application, you must provide a Gemini API Key in the backend environment. 
                  If you don't have a key, obtain one from the <a href="https://aistudio.google.com/" target="_blank" rel="noreferrer" style={{ color: 'var(--primary)', textDecoration: 'underline' }}>Google AI Studio</a>.
                </p>
                <p className="api-setup-desc" style={{ fontWeight: 600 }}>
                  Add your key to <code>backend/.env</code> (or the project root <code>.env</code>), start the Flask server, then refresh status — or enable <strong>Demo Mode</strong> above to explore offline:
                </p>
                <div className="api-setup-code-block">
                  {`GEMINI_API_KEY=your_gemini_api_key_here`}
                </div>
                <button className="btn btn-primary" onClick={checkConfigStatus}>
                  Check Config Again
                </button>
              </div>
            )}

            {/* Displaying actual content when Demo Mode is active or backend is configured */}
            {(isDemoMode || isConfigured !== false) && (
              <>
                {!isDataAvailable ? (
                  <div className="empty-state">
                    <div className="empty-state-icon"><Sparkles size={40} style={{ color: 'var(--primary)' }} /></div>
                    <h3 className="empty-state-title">Ready to Learn?</h3>
                    <p className="empty-state-desc">
                      Type or paste your studying notes in the sidebar on the left, or use the **"Insert Sample Notes"** helper, then click **"Generate Study Material"** to create a custom study suite instantly!
                    </p>
                  </div>
                ) : (
                  <>
                    {activeTab === 'guide' && <StudyGuide data={generatedData.guide} notes={notes} apiBase={API_BASE} isDemoMode={isDemoMode} />}
                    {activeTab === 'mindmap' && <MindMap data={generatedData.mindmap} onAskAboutConcept={handleAskAboutConcept} onExpandConcept={handleExpandConcept} />}
                    {activeTab === 'flashcards' && <Flashcards data={generatedData.flashcards} courseId={activeCourseId} />}
                    {activeTab === 'quiz' && <Quiz data={generatedData.quiz} />}
                    {activeTab === 'chat' && <Chat messages={chatMessages} onSendMessage={handleSendMessage} isGenerating={isChatGenerating} />}
                    {activeTab === 'match' && <MatchGame data={generatedData.guide} />}
                    {activeTab === 'grader' && <EssayGrader notes={notes} apiBase={API_BASE} isDemoMode={isDemoMode} />}
                    {activeTab === 'pomodoro' && <PomodoroTimer />}
                  </>
                )}
              </>
            )}

          </div>
        </section>

      </main>
    </div>
  );
}
