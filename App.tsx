import React, { useState, useEffect, useMemo } from 'react';
import { 
  Search, MessageCircle, Users, BarChart3, User, Send, Moon, Sun, 
  LogOut, Shield, Plus, X, Info, Eye, EyeOff, UserPlus, Archive, Download
} from 'lucide-react';
import { UserProfile, Patient, Message, AuditLog, UserRole, Ward, Department } from './types';
import { getWardColor } from './utils/wardColors';
import { createAuditLog, saveAuditLog, getAuditLogs } from './utils/auditLogger';

const VIBER_PURPLE = '#7360f2';
const DEPARTMENTS: Department[] = ['Surgery', 'Anesthesia', 'OB Gyne', 'Internal Medicine', 'Adult IDS', 'Pediatrics', 'Radiology', 'Nursing'];
const WARDS: Ward[] = ['NBAW', 'EIRID', 'Pav2', 'Pav3', 'Pav4', 'Pav5', 'Pav6', 'Pav7', 'Pav8', 'Pav10'];

const INITIAL_USERS: UserProfile[] = [
  { id: 'U001', surname: 'Admin', firstName: 'System', middleName: 'Super', prcNumber: '2026001', department: 'Nursing', specialty: 'System Administrator', email: 'admin@slh.gov.ph', cellularNumber: '+639171234567', password: 'Admin2026', role: 'sysadmin', createdAt: '2026-01-01' },
  { id: 'U002', surname: 'Clerk', firstName: 'Registry', middleName: 'Main', prcNumber: '2026002', department: 'Nursing', specialty: 'Registry Clerk', email: 'clerk@slh.gov.ph', cellularNumber: '+639181234567', password: 'Clerk2026', role: 'sysclerk', createdAt: '2026-01-01' },
  { id: 'U003', surname: 'Santos', firstName: 'Maria', middleName: 'Cruz', prcNumber: '1234567', department: 'Internal Medicine', specialty: 'Internist', email: 'doctor@slh.gov.ph', cellularNumber: '+639191234567', password: 'Santos1234567', role: 'hcw', createdAt: '2026-01-01' }
];

const INITIAL_PATIENTS: Patient[] = [
  { id: 'P001', surname: 'Dela Cruz', firstName: 'Pedro', age: 45, sex: 'M', diagnosis: 'Pneumonia', patientId: 'SLH-2026-001', ward: 'NBAW', roomNumber: '101', dateAdmitted: '2026-01-20', status: 'active', careTeam: ['U003'], mainHCW: 'U003' },
  { id: 'P002', surname: 'Garcia', firstName: 'Ana', age: 32, sex: 'F', diagnosis: 'Dengue Fever', patientId: 'SLH-2026-002', ward: 'EIRID', roomNumber: '205', dateAdmitted: '2026-01-22', status: 'active', careTeam: ['U003'], mainHCW: 'U003' }
];

export default function App() {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [users, setUsers] = useState<UserProfile[]>(() => {
    const saved = localStorage.getItem('clinichat_users');
    return saved ? JSON.parse(saved) : INITIAL_USERS;
  });
  const [patients, setPatients] = useState<Patient[]>(() => {
    const saved = localStorage.getItem('clinichat_patients');
    return saved ? JSON.parse(saved) : INITIAL_PATIENTS;
  });
  const [messages, setMessages] = useState<Message[]>(() => {
    const saved = localStorage.getItem('clinichat_messages');
    return saved ? JSON.parse(saved) : [];
  });
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(getAuditLogs());
  const [showPrivacyConsent, setShowPrivacyConsent] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [activeTab, setActiveTab] = useState<'patients' | 'team' | 'reports' | 'profile'>('patients');
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [messageInput, setMessageInput] = useState('');
  const [showLogin, setShowLogin] = useState(true);
  const [showAddPatient, setShowAddPatient] = useState(false);
  const [showPasswordLogin, setShowPasswordLogin] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [patientFilter, setPatientFilter] = useState<'active' | 'discharged'>('active');
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });

  useEffect(() => { localStorage.setItem('clinichat_users', JSON.stringify(users)); }, [users]);
  useEffect(() => { localStorage.setItem('clinichat_patients', JSON.stringify(patients)); }, [patients]);
  useEffect(() => { localStorage.setItem('clinichat_messages', JSON.stringify(messages)); }, [messages]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const user = users.find(u => u.email === loginForm.email && u.password === loginForm.password);
    if (user) {
      setCurrentUser(user);
      setShowLogin(false);
      const log = createAuditLog(user, 'LOGIN', 'System', 'User logged in');
      setAuditLogs(saveAuditLog(log, auditLogs));
      const hasConsented = localStorage.getItem(`privacy_consent_${user.id}`);
      if (!hasConsented) setShowPrivacyConsent(true);
    } else {
      alert('Invalid email or password');
    }
  };

  const handleLogout = () => {
    if (currentUser) {
      const log = createAuditLog(currentUser, 'LOGOUT', 'System', 'User logged out');
      setAuditLogs(saveAuditLog(log, auditLogs));
    }
    setCurrentUser(null);
    setShowLogin(true);
  };

  const sendMessage = () => {
    if (!messageInput.trim() || !selectedPatient || !currentUser) return;
    const newMessage: Message = {
      id: `M${Date.now()}`,
      patientId: selectedPatient.id,
      senderId: currentUser.id,
      senderName: `${currentUser.firstName} ${currentUser.surname}`,
      content: messageInput,
      timestamp: new Date().toISOString(),
      readBy: [currentUser.id]
    };
    setMessages([...messages, newMessage]);
    setMessageInput('');
  };

  const filteredPatients = useMemo(() => {
    return patients.filter(p => 
      p.status === patientFilter && (
        searchQuery === '' ||
        p.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.surname.toLowerCase().includes(searchQuery.toLowerCase())
      )
    );
  }, [patients, patientFilter, searchQuery]);

  const bgColor = darkMode ? '#1a1b1e' : '#f5f5f5';
  const cardBg = darkMode ? '#2a2b2e' : '#ffffff';
  const textColor = darkMode ? '#ffffff' : '#000000';

  if (showLogin) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: VIBER_PURPLE }}>
        <div className="bg-white rounded-3xl shadow-2xl p-8 w-full max-w-md mx-4">
          <div className="text-center mb-8">
            <MessageCircle size={48} className="mx-auto mb-4" style={{ color: VIBER_PURPLE }} />
            <h1 className="text-3xl font-bold mb-2">CliniChat SLH</h1>
            <p className="text-gray-600">San Lazaro Hospital</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            <input type="email" placeholder="Email" value={loginForm.email} onChange={(e) => setLoginForm({...loginForm, email: e.target.value})} className="w-full px-4 py-3 rounded-2xl border" required />
            <div className="relative">
              <input type={showPasswordLogin ? 'text' : 'password'} placeholder="Password" value={loginForm.password} onChange={(e) => setLoginForm({...loginForm, password: e.target.value})} className="w-full px-4 py-3 rounded-2xl border pr-12" required />
              <button type="button" onClick={() => setShowPasswordLogin(!showPasswordLogin)} className="absolute right-3 top-1/2 -translate-y-1/2">
                {showPasswordLogin ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)} />
              <span className="text-sm">Keep me logged in</span>
            </label>
            <button type="submit" className="w-full py-3 rounded-2xl text-white font-bold" style={{ backgroundColor: VIBER_PURPLE }}>Sign In</button>
          </form>
          <div className="mt-4 text-center text-sm text-gray-600">
            <p>Demo: admin@slh.gov.ph / Admin2026</p>
          </div>
        </div>
      </div>
    );
  }

  if (showPrivacyConsent) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl p-8 max-w-2xl">
          <Shield size={32} style={{ color: VIBER_PURPLE }} className="mb-4" />
          <h2 className="text-2xl font-bold mb-4">Data Privacy Notice</h2>
          <p className="mb-4">Philippine Data Privacy Act (DPA 2012) Compliance. San Lazaro Hospital collects and processes your personal information for patient care coordination.</p>
          <button onClick={() => { if(currentUser) { localStorage.setItem(`privacy_consent_${currentUser.id}`, 'true'); setShowPrivacyConsent(false); }}} className="w-full py-3 rounded-2xl text-white font-bold" style={{ backgroundColor: VIBER_PURPLE }}>I Accept</button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen" style={{ backgroundColor: bgColor, color: textColor }}>
      <div className="p-4 flex justify-between items-center" style={{ backgroundColor: cardBg }}>
        <div className="flex items-center gap-3">
          <MessageCircle size={28} style={{ color: VIBER_PURPLE }} />
          <div>
            <h1 className="font-bold">CliniChat SLH</h1>
            <p className="text-xs opacity-70">{currentUser?.firstName} • {currentUser?.role.toUpperCase()}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setDarkMode(!darkMode)} className="p-2 rounded-full">
            {darkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          <button onClick={handleLogout} className="p-2 rounded-full text-red-600">
            <LogOut size={20} />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-hidden">
        {activeTab === 'patients' && !selectedPatient && (
          <div className="h-full flex flex-col p-4">
            <div className="flex justify-between mb-4">
              <h2 className="text-xl font-bold">Patients</h2>
              <button onClick={() => setShowAddPatient(true)} className="px-4 py-2 rounded-xl text-white" style={{ backgroundColor: VIBER_PURPLE }}>
                <Plus size={20} />
              </button>
            </div>
            <div className="flex gap-2 mb-4">
              <button onClick={() => setPatientFilter('active')} className={`px-4 py-2 rounded-xl ${patientFilter === 'active' ? 'text-white' : ''}`} style={patientFilter === 'active' ? { backgroundColor: VIBER_PURPLE } : {}}>
                Active
              </button>
              <button onClick={() => setPatientFilter('discharged')} className={`px-4 py-2 rounded-xl ${patientFilter === 'discharged' ? 'text-white' : ''}`} style={patientFilter === 'discharged' ? { backgroundColor: VIBER_PURPLE } : {}}>
                Discharged
              </button>
            </div>
            <input type="text" placeholder="Search..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="mb-4 px-4 py-3 rounded-xl border" style={{ backgroundColor: cardBg }} />
            <div className="flex-1 overflow-y-auto space-y-2 pb-20">
              {filteredPatients.map(p => (
                <button key={p.id} onClick={() => setSelectedPatient(p)} className="w-full flex items-center gap-3 p-4 rounded-xl" style={{ backgroundColor: cardBg }}>
                  <div className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold" style={{ backgroundColor: getWardColor(p.ward) }}>
                    {p.firstName.substring(0,2)}{p.surname.substring(0,1)}
                  </div>
                  <div className="flex-1 text-left">
                    <div className="font-bold">{p.firstName} {p.surname}</div>
                    <div className="text-sm opacity-70">{p.ward} • Room {p.roomNumber}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'patients' && selectedPatient && (
          <div className="h-full flex flex-col">
            <div className="p-4 flex items-center gap-3" style={{ backgroundColor: cardBg }}>
              <button onClick={() => setSelectedPatient(null)} className="text-2xl">←</button>
              <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold" style={{ backgroundColor: getWardColor(selectedPatient.ward) }}>
                {selectedPatient.firstName.substring(0,2)}{selectedPatient.surname.substring(0,1)}
              </div>
              <div className="flex-1">
                <div className="font-bold">{selectedPatient.firstName} {selectedPatient.surname}</div>
                <div className="text-xs opacity-70">{selectedPatient.ward} • {selectedPatient.roomNumber}</div>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.filter(m => m.patientId === selectedPatient.id).map(msg => (
                <div key={msg.id} className={`flex ${msg.senderId === currentUser?.id ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[75%] p-3 rounded-2xl ${msg.senderId === currentUser?.id ? 'text-white' : ''}`} style={{ backgroundColor: msg.senderId === currentUser?.id ? VIBER_PURPLE : (darkMode ? '#3a3b3e' : '#e0e0e0') }}>
                    {msg.senderId !== currentUser?.id && <div className="text-xs font-bold mb-1">{msg.senderName}</div>}
                    <div>{msg.content}</div>
                    <div className="text-xs opacity-70 mt-1">{new Date(msg.timestamp).toLocaleTimeString()}</div>
                  </div>
                </div>
              ))}
            </div>
            {selectedPatient.status === 'active' && (
              <div className="p-4" style={{ backgroundColor: cardBg }}>
                <div className="flex gap-2">
                  <input type="text" value={messageInput} onChange={(e) => setMessageInput(e.target.value)} onKeyPress={(e) => e.key === 'Enter' && sendMessage()} placeholder="Type a message..." className="flex-1 px-4 py-3 rounded-xl border" style={{ backgroundColor: bgColor }} />
                  <button onClick={sendMessage} className="p-3 rounded-xl text-white" style={{ backgroundColor: VIBER_PURPLE }}>
                    <Send size={20} />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'team' && (
          <div className="p-4 space-y-2 overflow-y-auto pb-20">
            <h2 className="text-xl font-bold mb-4">Team Directory</h2>
            {users.map(u => (
              <div key={u.id} className="p-4 rounded-xl" style={{ backgroundColor: cardBg }}>
                <div className="font-bold">{u.firstName} {u.surname}</div>
                <div className="text-sm opacity-70">{u.specialty} • {u.department}</div>
                <div className="text-sm opacity-50">{u.email}</div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'reports' && (
          <div className="p-4 space-y-4 overflow-y-auto pb-20">
            <h2 className="text-xl font-bold">Reports</h2>
            <div className="p-6 rounded-xl" style={{ backgroundColor: cardBg }}>
              <div className="text-3xl font-bold mb-2" style={{ color: VIBER_PURPLE }}>
                {patients.filter(p => p.status === 'active').length}
              </div>
              <div className="text-sm opacity-70">Active Patients</div>
            </div>
            {currentUser?.role === 'sysadmin' && (
              <div className="p-6 rounded-xl" style={{ backgroundColor: cardBg }}>
                <h3 className="font-bold mb-2">Audit Trail</h3>
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {auditLogs.slice(-10).reverse().map(log => (
                    <div key={log.id} className="text-xs p-2 rounded" style={{ backgroundColor: darkMode ? '#1a1b1e' : '#f5f5f5' }}>
                      <div className="font-bold">{log.userName} • {log.action}</div>
                      <div className="opacity-70">{log.details}</div>
                      <div className="opacity-50">{new Date(log.timestamp).toLocaleString()}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'profile' && currentUser && (
          <div className="p-4 space-y-4 overflow-y-auto pb-20">
            <h2 className="text-xl font-bold">My Profile</h2>
            <div className="p-6 rounded-xl" style={{ backgroundColor: cardBg }}>
              <div className="font-bold text-xl mb-2">{currentUser.firstName} {currentUser.surname}</div>
              <div className="space-y-2 text-sm">
                <div><span className="opacity-70">PRC:</span> {currentUser.prcNumber}</div>
                <div><span className="opacity-70">Department:</span> {currentUser.department}</div>
                <div><span className="opacity-70">Specialty:</span> {currentUser.specialty}</div>
                <div><span className="opacity-70">Email:</span> {currentUser.email}</div>
                <div><span className="opacity-70">Phone:</span> {currentUser.cellularNumber}</div>
                <div><span className="opacity-70">Role:</span> {currentUser.role.toUpperCase()}</div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="fixed bottom-0 left-0 right-0 flex justify-around py-3" style={{ backgroundColor: cardBg }}>
        <button onClick={() => { setActiveTab('patients'); setSelectedPatient(null); }} style={{ color: activeTab === 'patients' ? VIBER_PURPLE : textColor }}>
          <Users size={24} />
        </button>
        <button onClick={() => setActiveTab('team')} style={{ color: activeTab === 'team' ? VIBER_PURPLE : textColor }}>
          <MessageCircle size={24} />
        </button>
        <button onClick={() => setActiveTab('reports')} style={{ color: activeTab === 'reports' ? VIBER_PURPLE : textColor }}>
          <BarChart3 size={24} />
        </button>
        <button onClick={() => setActiveTab('profile')} style={{ color: activeTab === 'profile' ? VIBER_PURPLE : textColor }}>
          <User size={24} />
        </button>
      </div>
    </div>
  );
                           }
