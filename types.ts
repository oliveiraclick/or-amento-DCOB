

export interface Feature {
  id: string;
  name: string;
  description: string;
  estimatedHoursLow: number;
  estimatedHoursHigh: number;
  aiReasoning?: string;
}

export interface Expense {
  id: string;
  name: string;
  cost: number;
  currency: 'BRL' | 'USD'; 
  frequency: 'monthly' | 'yearly' | 'one-time';
  category: 'server' | 'domain' | 'database' | 'security' | 'other';
}

export type BusinessModel = 'maintenance' | 'equity';
export type ProjectType = 'commercial' | 'internal';

export interface ProjectSettings {
  // Branding da Agência
  agencyName: string;
  agencySlogan: string;
  agencyWebsite: string;

  hourlyRate: number; 
  exchangeRate: number; 
  businessModel: BusinessModel;
  projectType: ProjectType; 
  
  // Prazo e Pagamento
  hoursPerDay: number; 
  paymentEntryPercent: number; 
  paymentInstallments: number; 
  
  // Segurança e Tecnologia (NOVOS)
  riskMargin: number; // Porcentagem de gordura/gestão/QA
  selectedStack: string[]; // Lista de tecnologias (ex: 'React', 'Node')
  projectContext: string; // Contexto do projeto para a IA (ex: 'Fintech', 'E-commerce')

  // Cenário 1: Manutenção Pura
  maintenanceFee: number; 
  
  // Cenário 2a: Parceria / Equity (Commercial)
  equityPercentage: number; 
  projectedClientRevenue: number; 
  equityDevDiscount: number; 
  equitySetupFee: number; 
  
  // Cenário 2b: Revenda / IP (Internal)
  resaleDiscount: number; 
}

export interface ProjectState {
  name: string;
  clientName: string;
  features: Feature[];
  expenses: Expense[];
  settings: ProjectSettings;
  // Metadata for local storage
  id?: string;
  createdAt?: string;
  updatedAt?: string;
}
