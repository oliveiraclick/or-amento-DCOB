import React, { useState, useEffect } from 'react';
import { ProjectState, ProjectSettings } from './types';
import { FeatureEstimator } from './components/FeatureEstimator';
import { ExpenseManager } from './components/ExpenseManager';
import { ProposalSummary } from './components/ProposalSummary';
import { ProjectList } from './components/ProjectList';
import { StorageService } from './services/storageService';
import { LayoutDashboard, Wallet, FileText, Code2, Calculator, RotateCcw, Briefcase, Building2, CalendarClock, CreditCard, Layers, ShieldAlert, Sparkles, Loader2, Globe, PenTool, Settings, X, FolderOpen } from 'lucide-react';
import { fetchDollarRate } from './services/currencyService';
import { suggestTechStack } from './services/aiService';

const INITIAL_PROJECT: ProjectState = {
  name: 'Novo Projeto',
  clientName: '',
  features: [],
  expenses: [],
  settings: {
    // Branding Defaults
    agencyName: 'DCOB.ORÇA',
    agencySlogan: 'Soluções Digitais & Inteligência de Software',
    agencyWebsite: 'www.dcob.dev',

    hourlyRate: 150,
    exchangeRate: 5.50,
    businessModel: 'maintenance',
    projectType: 'commercial',

    hoursPerDay: 6,
    paymentEntryPercent: 40,
    paymentInstallments: 3,

    // Novos Defaults
    riskMargin: 15, // 15% padrão para gestão/QA
    selectedStack: ['React', 'Node.js', 'PostgreSQL'],
    projectContext: '',

    maintenanceFee: 500,
    equityPercentage: 20,
    equityDevDiscount: 25,
    equitySetupFee: 1412,
    projectedClientRevenue: 15000,
    resaleDiscount: 40,
  }
};

const TECH_OPTIONS = [
  'React', 'React Native', 'Next.js', 'Node.js', 'TypeScript',
  'Python', 'PHP', 'Laravel', 'Java',
  'PostgreSQL', 'MySQL', 'MongoDB', 'Firebase',
  'AWS', 'Google Cloud', 'Docker', 'Vercel'
];

export default function App() {
  console.log("Rendering App Component...");
  // Load initial project (try to migrate legacy first, or load most recent, or start new)
  const [project, setProject] = useState<ProjectState>(() => {
    console.log("App: Initializing project state...");
    // 1. Try migration
    try {
      const legacy = StorageService.checkAndMigrateLegacy();
      if (legacy) {
        console.log("App: Legacy project found, migrating...");
        StorageService.clearLegacy();
        return {
          ...INITIAL_PROJECT,
          ...legacy,
          settings: { ...INITIAL_PROJECT.settings, ...legacy.settings } // Ensure settings merge
        };
      }

      // 2. Try to load the most recently updated project from the list
      console.log("App: Checking for existing projects...");
      const projects = StorageService.listProjects();
      if (projects.length > 0) {
        // Sort by recency
        const recent = projects.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())[0];
        console.log("App: Loading recent project", recent.id);
        const loaded = StorageService.loadProject(recent.id);
        if (loaded) return loaded;
      }
    } catch (e) {
      console.error("App: Error during initialization", e);
    }

    // 3. Start fresh
    console.log("App: Starting fresh project");
    return INITIAL_PROJECT;
  });

  const [activeTab, setActiveTab] = useState<'features' | 'expenses' | 'proposal'>('features');
  const [isDetectingStack, setIsDetectingStack] = useState(false);
  const [isMobileSettingsOpen, setIsMobileSettingsOpen] = useState(false);
  const [isProjectListOpen, setIsProjectListOpen] = useState(false);

  // Update Exchange Rate on Mount
  useEffect(() => {
    const loadRate = async () => {
      const rate = await fetchDollarRate();
      setProject(prev => ({
        ...prev,
        settings: { ...prev.settings, exchangeRate: rate }
      }));
    };
    loadRate();
  }, []);

  // Auto-Save to LocalStorage via Service
  useEffect(() => {
    if (project) {
      setProject(prev => {
        // Save returns the project with potentially updated ID/Timestamp
        // We only want to update state if ID changed to avoid loops, 
        // but saveProject updates timestamp every time. 
        // Actually, we just want to save.
        StorageService.saveProject(prev);
        return prev;
      });
    }
  }, [project]);

  const updateSettings = (key: keyof ProjectSettings, value: any) => {
    setProject(prev => ({
      ...prev,
      settings: { ...prev.settings, [key]: value }
    }));
  };

  const handleNewProject = () => {
    // Keep agency settings but reset project data
    const currentBranding = {
      agencyName: project.settings.agencyName,
      agencySlogan: project.settings.agencySlogan,
      agencyWebsite: project.settings.agencyWebsite,
      exchangeRate: project.settings.exchangeRate
    };

    setProject({
      ...INITIAL_PROJECT,
      id: undefined, // Force new ID generation on save
      settings: {
        ...INITIAL_PROJECT.settings,
        ...currentBranding
      }
    });
    setActiveTab('features');
    setIsMobileSettingsOpen(false);
  };

  const handleLoadProject = (id: string) => {
    const loaded = StorageService.loadProject(id);
    if (loaded) {
      setProject(loaded);
      setActiveTab('features');
      setIsMobileSettingsOpen(false);
    }
  };

  const toggleTech = (tech: string) => {
    const current = project.settings.selectedStack;
    const updated = current.includes(tech)
      ? current.filter(t => t !== tech)
      : [...current, tech];
    updateSettings('selectedStack', updated);
  };

  const handleAutoDetectStack = async () => {
    if (project.features.length === 0) {
      alert("Adicione algumas funcionalidades no escopo primeiro para a IA analisar.");
      return;
    }

    setIsDetectingStack(true);
    const featureNames = project.features.map(f => f.name);
    const suggestedStack = await suggestTechStack(featureNames, TECH_OPTIONS);

    if (suggestedStack.length > 0) {
      updateSettings('selectedStack', suggestedStack);
    }
    setIsDetectingStack(false);
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-100 font-sans print:bg-white print:block pb-20 md:pb-0">

      {/* MOBILE TOP BAR - SETTINGS ONLY */}
      <div className="md:hidden bg-slate-900 text-white p-4 flex justify-between items-center sticky top-0 z-50 shadow-md print:hidden">
        <h1 className="text-lg font-bold flex items-center gap-2">
          <Code2 className="text-indigo-500 w-5 h-5" />
          {activeTab === 'features' ? 'Escopo do Projeto' : activeTab === 'expenses' ? 'Despesas Cliente' : 'Proposta Final'}
        </h1>
        <div className="flex gap-2">
          <button onClick={() => setIsProjectListOpen(true)} className="p-1 rounded hover:bg-slate-800 text-slate-300">
            <FolderOpen className="w-6 h-6" />
          </button>
          <button onClick={() => setIsMobileSettingsOpen(!isMobileSettingsOpen)} className="p-1 rounded hover:bg-slate-800 text-slate-300">
            {isMobileSettingsOpen ? <X className="w-6 h-6" /> : <Settings className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* MOBILE BOTTOM NAVIGATION - MAIN TABS */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 flex justify-around items-center z-50 md:hidden pb-safe print:hidden">
        <button
          onClick={() => { setActiveTab('features'); setIsMobileSettingsOpen(false); }}
          className={`flex-1 flex flex-col items-center justify-center py-3 ${activeTab === 'features' ? 'text-indigo-600' : 'text-slate-400 hover:text-slate-600'}`}
        >
          <LayoutDashboard className="w-6 h-6 mb-1" />
          <span className="text-[10px] font-medium">Escopo</span>
        </button>
        <button
          onClick={() => { setActiveTab('expenses'); setIsMobileSettingsOpen(false); }}
          className={`flex-1 flex flex-col items-center justify-center py-3 ${activeTab === 'expenses' ? 'text-indigo-600' : 'text-slate-400 hover:text-slate-600'}`}
        >
          <Wallet className="w-6 h-6 mb-1" />
          <span className="text-[10px] font-medium">Despesas</span>
        </button>
        <button
          onClick={() => { setActiveTab('proposal'); setIsMobileSettingsOpen(false); }}
          className={`flex-1 flex flex-col items-center justify-center py-3 ${activeTab === 'proposal' ? 'text-indigo-600' : 'text-slate-400 hover:text-slate-600'}`}
        >
          <FileText className="w-6 h-6 mb-1" />
          <span className="text-[10px] font-medium">Proposta</span>
        </button>
      </nav>

      {/* SIDEBAR DRAWER (SETTINGS) - Responsive behavior */}
      <aside className={`
        fixed inset-y-0 left-0 z-40 w-80 bg-slate-900 text-slate-300 transform transition-transform duration-300 ease-in-out shadow-2xl md:translate-x-0 md:relative md:shadow-xl md:h-screen md:sticky md:top-0 overflow-y-auto custom-scrollbar flex flex-col print:hidden
        ${isMobileSettingsOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="p-6 border-b border-slate-800 shrink-0 flex justify-between items-center bg-slate-950">
          <div>
            <h1 className="text-xl font-bold text-white flex items-center gap-2">
              <Code2 className="text-indigo-500 w-5 h-5" />
              DCOB.ORÇA
            </h1>
            <p className="text-[10px] text-slate-500 mt-0.5">Gestão de Orçamentos com IA</p>
          </div>
          <div className="flex gap-1">
            <button
              onClick={() => setIsProjectListOpen(true)}
              className="text-slate-500 hover:text-white p-2 rounded-full hover:bg-slate-800 transition"
              title="Meus Projetos"
            >
              <FolderOpen className="w-4 h-4" />
            </button>
            <button
              onClick={handleNewProject}
              className="text-slate-500 hover:text-white p-2 rounded-full hover:bg-slate-800 transition"
              title="Novo Projeto (Resetar)"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* DESKTOP NAV (Hidden on mobile, showing only in Drawer on desktop view mostly but we keep it sync) */}
        <nav className="p-4 space-y-2 shrink-0 hidden md:block">
          <button
            onClick={() => setActiveTab('features')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'features' ? 'bg-indigo-600 text-white shadow-lg' : 'hover:bg-slate-800'}`}
          >
            <LayoutDashboard className="w-5 h-5" />
            Escopo e IA
          </button>
          <button
            onClick={() => setActiveTab('expenses')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'expenses' ? 'bg-indigo-600 text-white shadow-lg' : 'hover:bg-slate-800'}`}
          >
            <Wallet className="w-5 h-5" />
            Despesas (OpEx)
          </button>
          <button
            onClick={() => setActiveTab('proposal')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'proposal' ? 'bg-indigo-600 text-white shadow-lg' : 'hover:bg-slate-800'}`}
          >
            <FileText className="w-5 h-5" />
            Proposta & Contrato
          </button>
        </nav>

        {/* SETTINGS CONTENT */}
        <div className="p-6 border-t border-slate-800 bg-slate-900/50 space-y-8">

          {/* Agency Branding */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-3 text-indigo-400 flex items-center gap-2">
              <PenTool className="w-3 h-3" /> Sua Agência
            </label>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-slate-400 mb-1 block">Nome da Empresa</label>
                <input
                  type="text"
                  value={project.settings.agencyName}
                  onChange={(e) => updateSettings('agencyName', e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs text-slate-400 mb-1 block">Website</label>
                <div className="flex items-center bg-slate-800 border border-slate-700 rounded overflow-hidden">
                  <div className="pl-3 text-slate-500"><Globe className="w-3 h-3" /></div>
                  <input
                    type="text"
                    value={project.settings.agencyWebsite}
                    onChange={(e) => updateSettings('agencyWebsite', e.target.value)}
                    className="w-full bg-transparent px-3 py-2 text-sm text-white focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs text-slate-400 mb-1 block">Slogan (Rodapé)</label>
                <input
                  type="text"
                  value={project.settings.agencySlogan}
                  onChange={(e) => updateSettings('agencySlogan', e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded px-3 py-2 text-xs text-slate-300 focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Global Settings */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-3 text-indigo-400 flex items-center gap-2">
              <Calculator className="w-3 h-3" /> Precificação do Projeto
            </label>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-slate-400 mb-1 block">Nome do Cliente</label>
                <input
                  type="text"
                  value={project.clientName}
                  onChange={(e) => setProject(p => ({ ...p, clientName: e.target.value }))}
                  className="w-full bg-slate-800 border border-slate-700 rounded px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
                  placeholder="Empresa X"
                />
              </div>
              <div>
                <label className="text-xs text-slate-400 mb-1 block">Contexto do Projeto (IA)</label>
                <textarea
                  value={project.settings.projectContext || ''}
                  onChange={(e) => updateSettings('projectContext', e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none h-20 resize-none"
                  placeholder="Ex: App de Delivery tipo iFood, com rastreamento em tempo real..."
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs text-slate-400 mb-1 block">R$/Hora</label>
                  <input
                    type="number"
                    value={project.settings.hourlyRate}
                    onChange={(e) => updateSettings('hourlyRate', Number(e.target.value))}
                    className="w-full bg-slate-800 border border-slate-700 rounded px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400 mb-1 block">Dólar (US$)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={project.settings.exchangeRate}
                    onChange={(e) => updateSettings('exchangeRate', Number(e.target.value))}
                    className="w-full bg-slate-800 border border-slate-700 rounded px-3 py-2 text-sm text-green-400 font-bold focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs text-slate-400 mb-1 block flex items-center gap-1" title="Margem para gestão de projeto, reuniões, QA e deploy.">
                  <ShieldAlert className="w-3 h-3 text-orange-400" /> Margem Segurança / QA (%)
                </label>
                <input
                  type="number"
                  value={project.settings.riskMargin}
                  onChange={(e) => updateSettings('riskMargin', Number(e.target.value))}
                  className="w-full bg-slate-800 border border-slate-700 rounded px-3 py-2 text-sm text-orange-300 focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Productivity */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-3 text-indigo-400 flex items-center gap-2">
              <CalendarClock className="w-3 h-3" /> Prazos
            </label>
            <div>
              <label className="text-xs text-slate-400 mb-1 block">Horas/Dia dedicadas</label>
              <input
                type="number"
                value={project.settings.hoursPerDay}
                onChange={(e) => updateSettings('hoursPerDay', Number(e.target.value))}
                className="w-full bg-slate-800 border border-slate-700 rounded px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Tech Stack Selection */}
          <div className="pb-10">
            <div className="flex justify-between items-center mb-3">
              <label className="block text-xs font-semibold uppercase tracking-wider text-indigo-400 flex items-center gap-2">
                <Layers className="w-3 h-3" /> Stack Tecnológica
              </label>
              <button
                onClick={handleAutoDetectStack}
                disabled={isDetectingStack}
                className="text-[10px] bg-indigo-900 hover:bg-indigo-800 text-indigo-200 px-2 py-1 rounded flex items-center gap-1 transition-colors disabled:opacity-50"
                title="Sugerir tecnologias baseadas no escopo"
              >
                {isDetectingStack ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                IA
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {TECH_OPTIONS.map(tech => (
                <button
                  key={tech}
                  onClick={() => toggleTech(tech)}
                  className={`text-[10px] px-2 py-1 rounded border transition-colors ${project.settings.selectedStack.includes(tech)
                    ? 'bg-indigo-600 text-white border-indigo-500'
                    : 'bg-slate-800 text-slate-400 border-slate-700 hover:border-slate-500'
                    }`}
                >
                  {tech}
                </button>
              ))}
            </div>
          </div>

        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto bg-slate-100 print:bg-white print:overflow-visible print:w-full print:p-0">

        {/* Overlay for mobile settings drawer */}
        {isMobileSettingsOpen && (
          <div
            className="fixed inset-0 bg-black/50 z-30 md:hidden print:hidden"
            onClick={() => setIsMobileSettingsOpen(false)}
          />
        )}

        <div className="p-4 md:p-8 max-w-6xl mx-auto print:max-w-none print:mx-0 print:p-0">

          {/* Headers hidden on print */}
          <header className="mb-6 md:mb-8 print:hidden hidden md:block">
            <h2 className="text-2xl md:text-3xl font-bold text-slate-800 tracking-tight">
              {activeTab === 'features' && 'Definição de Funcionalidades'}
              {activeTab === 'expenses' && 'Custos Operacionais do Projeto'}
              {activeTab === 'proposal' && 'Comparativo de Modelos de Negócio'}
            </h2>
            <p className="text-slate-500 mt-2 text-sm md:text-lg">
              {activeTab === 'features' && 'Use a IA para estimar o tempo de desenvolvimento de cada item.'}
              {activeTab === 'expenses' && 'Liste servidores, domínios e outros custos (em Real ou Dólar).'}
              {activeTab === 'proposal' && 'Apresente os custos de desenvolvimento e compare os modelos de contrato.'}
            </p>
          </header>

          <div className="space-y-8">

            {activeTab === 'features' && (
              <FeatureEstimator
                features={project.features}
                setFeatures={(val) => setProject(p => ({ ...p, features: typeof val === 'function' ? val(p.features) : val }))}
                hourlyRate={project.settings.hourlyRate}
                projectContext={project.settings.projectContext}
              />
            )}

            {activeTab === 'expenses' && (
              <ExpenseManager
                expenses={project.expenses}
                setExpenses={(val) => setProject(p => ({ ...p, expenses: typeof val === 'function' ? val(p.expenses) : val }))}
                exchangeRate={project.settings.exchangeRate}
              />
            )}

            {activeTab === 'proposal' && (
              <div className="space-y-6">

                {/* Configuration Panel - Hidden on Print */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 print:hidden">
                  <h3 className="text-lg font-semibold text-slate-800 mb-6 flex items-center gap-2">
                    <Calculator className="w-5 h-5 text-indigo-600" />
                    Simulador de Cenários
                  </h3>

                  {/* PROJECT TYPE SELECTOR */}
                  <div className="mb-6 bg-slate-50 p-4 rounded-lg border border-slate-200">
                    <label className="block text-sm font-bold text-slate-700 mb-3 uppercase tracking-wide">Tipo de Projeto</label>
                    <div className="flex flex-col sm:flex-row gap-4">
                      <button
                        onClick={() => updateSettings('projectType', 'commercial')}
                        className={`flex-1 flex items-center gap-3 p-3 rounded-lg border-2 transition-all ${project.settings.projectType === 'commercial'
                          ? 'border-indigo-600 bg-indigo-50 text-indigo-900'
                          : 'border-slate-200 bg-white text-slate-500 hover:border-slate-300'
                          }`}
                      >
                        <Briefcase className={`w-5 h-5 ${project.settings.projectType === 'commercial' ? 'text-indigo-600' : 'text-slate-400'}`} />
                        <div className="text-left">
                          <div className="font-bold text-sm">Comercial / SaaS</div>
                          <div className="text-xs opacity-75">Gera faturamento recorrente</div>
                        </div>
                      </button>

                      <button
                        onClick={() => updateSettings('projectType', 'internal')}
                        className={`flex-1 flex items-center gap-3 p-3 rounded-lg border-2 transition-all ${project.settings.projectType === 'internal'
                          ? 'border-emerald-600 bg-emerald-50 text-emerald-900'
                          : 'border-slate-200 bg-white text-slate-500 hover:border-slate-300'
                          }`}
                      >
                        <Building2 className={`w-5 h-5 ${project.settings.projectType === 'internal' ? 'text-emerald-600' : 'text-slate-400'}`} />
                        <div className="text-left">
                          <div className="font-bold text-sm">Uso Interno / Ferramenta</div>
                          <div className="text-xs opacity-75">Não gera venda (Uso próprio)</div>
                        </div>
                      </button>
                    </div>
                  </div>

                  {/* Payment Terms Config */}
                  <div className="mb-6 p-4 rounded-lg border border-slate-200">
                    <div className="flex items-center gap-2 mb-4">
                      <CreditCard className="w-5 h-5 text-slate-500" />
                      <span className="font-medium text-slate-700">Condições de Pagamento</span>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-500 mb-1 uppercase">Entrada (%)</label>
                        <input
                          type="number"
                          value={project.settings.paymentEntryPercent}
                          onChange={(e) => updateSettings('paymentEntryPercent', Number(e.target.value))}
                          className="w-full border border-slate-300 rounded px-3 py-2 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-500 mb-1 uppercase">Parcelas Restantes</label>
                        <input
                          type="number"
                          value={project.settings.paymentInstallments}
                          onChange={(e) => updateSettings('paymentInstallments', Number(e.target.value))}
                          className="w-full border border-slate-300 rounded px-3 py-2 text-sm"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

                    {/* Scenario A Config */}
                    <div className="space-y-4 p-4 bg-slate-50 rounded-lg border border-slate-200 h-full">
                      <div className="font-medium text-slate-700 border-b pb-2 border-slate-200">
                        Cenário 1: Tradicional (Fixo)
                      </div>
                      <div>
                        <label className="block text-sm text-slate-600 mb-1">Manutenção Mensal (R$)</label>
                        <input
                          type="number"
                          value={project.settings.maintenanceFee}
                          onChange={(e) => updateSettings('maintenanceFee', Number(e.target.value))}
                          className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-200 focus:outline-none"
                          placeholder="Ex: 500.00"
                        />
                      </div>
                    </div>

                    {/* Scenario B Config - DYNAMIC */}
                    <div className={`space-y-4 p-4 rounded-lg border h-full ${project.settings.projectType === 'commercial'
                      ? 'bg-indigo-50 border-indigo-100'
                      : 'bg-emerald-50 border-emerald-100'
                      }`}>
                      <div className={`font-medium border-b pb-2 flex justify-between ${project.settings.projectType === 'commercial' ? 'text-indigo-800 border-indigo-200' : 'text-emerald-800 border-emerald-200'
                        }`}>
                        <span>
                          Cenário 2: {project.settings.projectType === 'commercial' ? 'Parceria (%)' : 'Revenda (IP)'}
                        </span>
                      </div>

                      {project.settings.projectType === 'commercial' ? (
                        <>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm text-indigo-900 mb-1">Sua % no Projeto</label>
                              <input
                                type="number"
                                value={project.settings.equityPercentage}
                                onChange={(e) => updateSettings('equityPercentage', Number(e.target.value))}
                                className="w-full border border-indigo-200 rounded px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-200 focus:outline-none"
                              />
                            </div>
                            <div>
                              <label className="block text-sm text-indigo-900 mb-1">Faturamento Est. (R$)</label>
                              <input
                                type="number"
                                value={project.settings.projectedClientRevenue}
                                onChange={(e) => updateSettings('projectedClientRevenue', Number(e.target.value))}
                                className="w-full border border-indigo-200 rounded px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-200 focus:outline-none"
                              />
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-4 pt-2 border-t border-indigo-200">
                            <div>
                              <label className="block text-sm text-indigo-900 mb-1">Desconto Dev. (%)</label>
                              <input
                                type="number"
                                value={project.settings.equityDevDiscount}
                                onChange={(e) => updateSettings('equityDevDiscount', Number(e.target.value))}
                                className="w-full border border-indigo-200 rounded px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-200 focus:outline-none"
                              />
                            </div>
                            <div>
                              <label className="block text-sm text-indigo-900 mb-1">Taxa Setup (R$)</label>
                              <input
                                type="number"
                                value={project.settings.equitySetupFee}
                                onChange={(e) => updateSettings('equitySetupFee', Number(e.target.value))}
                                className="w-full border border-indigo-200 rounded px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-200 focus:outline-none"
                              />
                            </div>
                          </div>
                        </>
                      ) : (
                        // INTERNAL / RESALE FIELDS
                        <>
                          <div>
                            <p className="text-xs text-emerald-700 mb-3 leading-relaxed">
                              Neste modelo, você concede um desconto agressivo no desenvolvimento em troca do
                              direito de <strong>revender o código (White Label)</strong> para outras empresas.
                            </p>
                            <label className="block text-sm text-emerald-900 mb-1">Desconto p/ Revenda (%)</label>
                            <input
                              type="number"
                              value={project.settings.resaleDiscount}
                              onChange={(e) => updateSettings('resaleDiscount', Number(e.target.value))}
                              className="w-full border border-emerald-200 rounded px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-200 focus:outline-none"
                              placeholder="Ex: 40"
                            />
                          </div>
                          <div className="pt-2 border-t border-emerald-200">
                            <div className="text-xs text-emerald-800 font-medium">
                              * A manutenção mensal segue o valor padrão.
                            </div>
                          </div>
                        </>
                      )}

                    </div>

                  </div>
                </div>

                {/* The Proposal Output - Handles both screen view and print generation */}
                <ProposalSummary project={project} />
              </div>
            )}

          </div>
        </div>
        <ProjectList
          isOpen={isProjectListOpen}
          onClose={() => setIsProjectListOpen(false)}
          currentProjectId={project.id}
          onSelectProject={handleLoadProject}
          onNewProject={handleNewProject}
        />
      </main>
    </div>
  );
}