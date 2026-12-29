import { useCallback, useEffect, useState } from 'react';
import { CandidateInfo } from './components/CandidateInfo';
import { ChatInput } from './components/ChatInput';
import { ChatWindow } from './components/ChatWindow';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { WelcomeScreen } from './components/WelcomeScreen';
import { GEMINI_MODELS } from './data/knowledgeData';
import { AchievementsPage } from './pages/AchievementsPage';
import { ExperiencePage } from './pages/ExperiencePage';
import { GitHubPage } from './pages/GitHubPage';
import { ProfilePage } from './pages/ProfilePage';
import { ProjectsPage } from './pages/ProjectsPage';
import { SkillsPage } from './pages/SkillsPage';
import { ChatApiError, sendChatMessage } from './services/chatService';
import { fetchHealthStatus, fetchLiveMcpTools } from './services/healthService';
import type {
  ChatMessageItem,
  MCPConnectionState,
  NavPage,
} from './types/dashboard';

function formatTime(): string {
  return new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function createId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export default function App() {
  const [activePage, setActivePage] = useState<NavPage>('chat');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [rightPanelMobileOpen, setRightPanelMobileOpen] = useState(false);

  const [messages, setMessages] = useState<ChatMessageItem[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedModel, setSelectedModel] = useState(GEMINI_MODELS[0].id);

  const [mcpState, setMcpState] = useState<MCPConnectionState>('connecting');
  const [mcpDetail, setMcpDetail] = useState('Checking backend health...');

  const checkHealth = useCallback(async () => {
    setMcpState('connecting');
    setMcpDetail('Checking FastAPI backend & MCP server status...');
    try {
      const data = await fetchHealthStatus();
      try {
        const live = await fetchLiveMcpTools();
        if (live.connected) {
          setMcpState('connected');
          setMcpDetail(
            `Backend v${data.version} · MCP connected (${live.transport}, ${live.count} tools)`
          );
          return;
        }
      } catch {
        // Fall through to disconnected if MCP server cannot be reached
      }

      setMcpState('disconnected');
      setMcpDetail(
        `Backend v${data.version} online · MCP Server unreachable (${data.checks?.mcp_server ?? 'offline'})`
      );
    } catch {
      setMcpState('error');
      setMcpDetail(
        'Backend API unreachable. Verify VITE_API_BASE_URL and confirm the backend service is running.'
      );
    }
  }, []);

  useEffect(() => {
    void checkHealth();
  }, [checkHealth]);

  const submitPrompt = useCallback(
    async (promptText: string) => {
      const trimmed = promptText.trim();
      if (!trimmed || isLoading) return;

      const userMessage: ChatMessageItem = {
        id: createId(),
        role: 'user',
        content: trimmed,
        timestamp: formatTime(),
      };

      const historyPayload = messages
        .filter((m): m is ChatMessageItem & { role: 'user' | 'assistant' } =>
          m.role === 'user' || m.role === 'assistant'
        )
        .map((m) => ({ role: m.role, content: m.content }));

      setActivePage('chat');
      setInputValue('');
      setMessages((prev) => [...prev, userMessage]);
      setIsLoading(true);

      try {
        const res = await sendChatMessage({
          message: trimmed,
          model: selectedModel,
          history: historyPayload,
        });

        const assistantMessage: ChatMessageItem = {
          id: createId(),
          role: 'assistant',
          content: res.reply,
          timestamp: formatTime(),
          sources: res.sources,
          toolsUsed: res.tools_used,
          model: res.model ?? selectedModel,
        };
        setMessages((prev) => [...prev, assistantMessage]);
      } catch (err) {
        const messageText =
          err instanceof ChatApiError
            ? err.message
            : 'Unexpected error communicating with the backend.';
        const errorMessage: ChatMessageItem = {
          id: createId(),
          role: 'error',
          content: messageText,
          timestamp: formatTime(),
        };
        setMessages((prev) => [...prev, errorMessage]);
      } finally {
        setIsLoading(false);
      }
    },
    [isLoading, messages, selectedModel]
  );

  const handleNewChat = () => {
    setMessages([]);
    setInputValue('');
    setActivePage('chat');
  };

  const renderPageContent = () => {
    switch (activePage) {
      case 'profile':
        return <ProfilePage />;
      case 'projects':
        return <ProjectsPage />;
      case 'skills':
        return <SkillsPage />;
      case 'experience':
        return <ExperiencePage />;
      case 'achievements':
        return <AchievementsPage />;
      case 'github':
        return <GitHubPage />;
      case 'chat':
      default:
        return (
          <div className="flex flex-1 flex-col min-h-0">
            {messages.length === 0 ? (
              <WelcomeScreen
                onSelectQuestion={(prompt) => void submitPrompt(prompt)}
                disabled={isLoading}
              />
            ) : (
              <ChatWindow messages={messages} isLoading={isLoading} />
            )}

            <ChatInput
              value={inputValue}
              onChange={setInputValue}
              onSend={() => void submitPrompt(inputValue)}
              isLoading={isLoading}
              mcpState={mcpState}
              mcpDetail={mcpDetail}
              onRefreshHealth={checkHealth}
              models={GEMINI_MODELS}
              selectedModel={selectedModel}
              onSelectModel={setSelectedModel}
            />
          </div>
        );
    }
  };

  return (
    <div className="flex h-dvh w-full max-w-full overflow-hidden bg-[#050510] text-[#F5F6FF]">
      {/* Left Navigation Sidebar */}
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      {/* Center Content Area */}
      <main className="flex flex-1 flex-col min-w-0 h-full overflow-hidden bg-[#050510]">
        <Header
          activePage={activePage}
          onNewChat={handleNewChat}
          onClearChat={handleNewChat}
          onRefreshHealth={() => void checkHealth()}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onToggleRightPanel={() => setRightPanelMobileOpen((prev) => !prev)}
          hasMessages={messages.length > 0}
        />

        {renderPageContent()}
      </main>

      {/* Right Candidate Info Panel */}
      <CandidateInfo
        isOpenMobile={rightPanelMobileOpen}
        onCloseMobile={() => setRightPanelMobileOpen(false)}
      />
    </div>
  );
}
