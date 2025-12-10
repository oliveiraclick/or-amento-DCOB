import React from 'react';
import { ProjectState } from '../types';
import { Rocket, ShieldCheck, AlertCircle, TrendingUp, CheckCircle2, Percent, Printer, Server, Code2, HeartHandshake, Copy, Lock, Calendar, CreditCard, Layers, MessageCircle } from 'lucide-react';

interface ProposalSummaryProps {
   project: ProjectState;
}

export const ProposalSummary: React.FC<ProposalSummaryProps> = ({ project }) => {
   const { exchangeRate, projectType, hoursPerDay, paymentEntryPercent, paymentInstallments, riskMargin, selectedStack, agencyName, agencyWebsite, agencySlogan } = project.settings;

   // Usar valores configurados ou fallback
   const DISPLAY_AGENCY_NAME = agencyName || "DCOB.DEV";
   const DISPLAY_AGENCY_SLOGAN = agencySlogan || "Soluções Digitais & Inteligência de Software";

   // CÁLCULOS DE HORAS
   const totalHoursLow = project.features.reduce((acc, f) => acc + f.estimatedHoursLow, 0);
   const totalHoursHigh = project.features.reduce((acc, f) => acc + f.estimatedHoursHigh, 0);
   const avgHours = Math.round((totalHoursLow + totalHoursHigh) / 2);

   // CÁLCULO FINANCEIRO BASE (Development Only)
   const baseDevCost = avgHours * project.settings.hourlyRate;

   // APLICAÇÃO DA MARGEM DE RISCO/GESTÃO
   const riskFee = baseDevCost * (riskMargin / 100);
   const devCostFull = baseDevCost + riskFee; // Custo Final para o cliente (Base + Gestão)

   // Cálculo de Prazo (Weeks)
   const estimatedWeeks = Math.ceil(avgHours / (hoursPerDay * 5));

   // ----- CÁLCULOS DO CENÁRIO B -----
   let discountAmount = 0;
   let devCostDiscounted = 0;
   let scenarioB_TotalInitial = 0;
   let discountPercentage = 0;

   if (projectType === 'commercial') {
      discountPercentage = project.settings.equityDevDiscount;
      discountAmount = devCostFull * (discountPercentage / 100);
      devCostDiscounted = devCostFull - discountAmount;
      scenarioB_TotalInitial = devCostDiscounted + project.settings.equitySetupFee;
   } else {
      // INTERNAL / RESALE
      discountPercentage = project.settings.resaleDiscount;
      discountAmount = devCostFull * (discountPercentage / 100);
      devCostDiscounted = devCostFull - discountAmount;
      scenarioB_TotalInitial = devCostDiscounted;
   }

   // Função auxiliar para converter custo para BRL
   const getCostInBRL = (cost: number, currency: 'BRL' | 'USD') => {
      return currency === 'USD' ? cost * exchangeRate : cost;
   };

   // Cálculo de Despesas do Cliente (OpEx)
   const monthlyExpenses = project.expenses.reduce((acc, curr) => {
      const costBRL = getCostInBRL(curr.cost, curr.currency);
      if (curr.frequency === 'monthly') return acc + costBRL;
      if (curr.frequency === 'yearly') return acc + (costBRL / 12);
      return acc;
   }, 0);

   // Cenário 2a: Equity Income (SaaS)
   const scenario2_EquityIncome = (project.settings.projectedClientRevenue * (project.settings.equityPercentage / 100));

   const handlePrint = () => {
      window.print();
   };

   const handleShareWhatsapp = () => {
      const text = `📋 *Proposta Comercial: ${project.name}*
🏢 *Cliente:* ${project.clientName || 'N/A'}

🛠 *Escopo:* ${project.features.length} funcionalidades
⏱ *Prazo Est:* ~${estimatedWeeks} semanas

💰 *Opção A (Exclusivo):* R$ ${devCostFull.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
💰 *Opção B (${projectType === 'commercial' ? 'Parceria' : 'Revenda'}):* R$ ${scenarioB_TotalInitial.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} ${projectType === 'commercial' ? '+ % Fat.' : ''}

🔗 _Gerado via DCOB.ORÇA_`;

      const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
      window.open(url, '_blank');
   };

   const renderPaymentTerms = (totalValue: number, colorClass: string) => {
      const entryValue = totalValue * (paymentEntryPercent / 100);
      const remainingValue = totalValue - entryValue;
      const installmentValue = remainingValue / paymentInstallments;

      return (
         <div className={`mt-4 p-3 rounded border text-sm ${colorClass}`}>
            <div className="font-bold mb-2 flex items-center gap-2 uppercase text-xs tracking-wider opacity-80">
               <CreditCard className="w-3 h-3" /> Plano de Pagamento
            </div>
            <div className="flex justify-between items-center mb-1">
               <span>Entrada ({paymentEntryPercent}%):</span>
               <span className="font-bold">R$ {entryValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
            </div>
            <div className="flex justify-between items-center">
               <span>{paymentInstallments}x Parcelas:</span>
               <span className="font-bold">R$ {installmentValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
            </div>
         </div>
      );
   };

   const themeColor = projectType === 'commercial' ? 'indigo' : 'emerald';
   const ThemeIcon = projectType === 'commercial' ? HeartHandshake : Copy;

   return (
      <div className="flex flex-col gap-6">

         {/* ----------------- SCREEN VIEW (INTERACTIVE) ----------------- */}
         <div className="print:hidden flex flex-col gap-6">
            <div className="flex justify-end gap-2">
               <button
                  onClick={handleShareWhatsapp}
                  className="flex items-center gap-2 bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 transition shadow-lg font-medium"
               >
                  <MessageCircle className="w-4 h-4" />
                  Enviar WhatsApp
               </button>
               <button
                  onClick={handlePrint}
                  className="flex items-center gap-2 bg-slate-800 text-white px-4 py-2 rounded-lg hover:bg-slate-700 transition shadow-lg font-medium"
               >
                  <Printer className="w-4 h-4" />
                  Gerar PDF Oficial
               </button>
            </div>

            {/* CABEÇALHO DA PROPOSTA */}
            <div className="bg-gradient-to-r from-slate-900 to-slate-800 text-white p-8 rounded-xl shadow-lg relative overflow-hidden">
               <div className="absolute top-0 right-0 p-4 opacity-10">
                  <Rocket className="w-32 h-32" />
               </div>
               <div className="relative z-10">
                  <div className="flex items-center gap-3 mb-4">
                     <div className={`bg-${themeColor}-500 p-2 rounded text-white`}>
                        <Code2 className="w-6 h-6" />
                     </div>
                     <span className={`font-bold tracking-wider text-${themeColor}-200`}>{DISPLAY_AGENCY_NAME}</span>
                  </div>
                  <h2 className="text-3xl font-bold mb-2">Proposta Comercial</h2>
                  <p className="text-slate-300 text-lg">Projeto: {project.name}</p>
                  <div className="flex gap-4 mt-4 text-sm text-slate-400 border-t border-slate-700 pt-4">
                     <span>Cliente: {project.clientName || 'Não informado'}</span>
                     <span>•</span>
                     <span>Tipo: {projectType === 'commercial' ? 'Comercial (SaaS)' : 'Uso Interno'}</span>
                     <span className="flex items-center gap-1 text-white font-medium ml-4">
                        <Calendar className="w-4 h-4" /> Prazo: ~{estimatedWeeks} Semanas
                     </span>
                  </div>
               </div>
            </div>

            {/* 1. INVESTIMENTO INICIAL (SETUP) - COMPARATIVO */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
               <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex items-center gap-2">
                  <div className="bg-slate-800 text-white p-1.5 rounded">1</div>
                  <h3 className="font-bold text-slate-800 text-lg">Investimento Inicial (Setup & Desenvolvimento)</h3>
               </div>

               <div className="p-6">
                  <p className="text-slate-600 mb-6">
                     O valor inclui desenvolvimento de <strong>{project.features.length} funcionalidades</strong> (~{avgHours} horas), configuração de ambiente, testes (QA) e gestão de projeto ({riskMargin}% de margem de segurança inclusa).
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                     {/* Preço Cheio */}
                     <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col justify-between">
                        <div>
                           <h4 className="font-semibold text-slate-700 mb-1">Opção A: Exclusiva</h4>
                           <p className="text-xs text-slate-500">
                              {projectType === 'commercial'
                                 ? 'Contratação tradicional de desenvolvimento.'
                                 : 'Código fonte 100% propriedade do cliente.'}
                           </p>
                        </div>
                        <div className="mt-4">
                           <span className="text-2xl font-bold text-slate-800">R$ {devCostFull.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                           {renderPaymentTerms(devCostFull, 'bg-slate-200 border-slate-300 text-slate-700')}
                        </div>
                     </div>

                     {/* Preço com Desconto (Parceiro ou Revenda) */}
                     <div className={`p-4 rounded-xl border-2 border-${themeColor}-500 bg-${themeColor}-50 flex flex-col justify-between relative overflow-hidden`}>
                        <div className={`absolute top-0 right-0 bg-${themeColor}-500 text-white text-[10px] font-bold px-2 py-1 rounded-bl`}>
                           -{discountPercentage}% OFF
                        </div>
                        <div>
                           <h4 className={`font-semibold text-${themeColor}-900 mb-1 flex items-center gap-2`}>
                              Opção B: {projectType === 'commercial' ? 'Valor Parceiro' : 'Valor Revenda'} <ThemeIcon className={`w-4 h-4 text-${themeColor}-600`} />
                           </h4>
                        </div>
                        <div className="mt-4 space-y-1">
                           <div className={`flex justify-between text-xs text-${themeColor}-800`}>
                              <span>Desenvolvimento (c/ desc.):</span>
                              <span className="font-medium">R$ {devCostDiscounted.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                           </div>

                           {projectType === 'commercial' && (
                              <div className={`flex justify-between text-xs text-${themeColor}-800`}>
                                 <span>Taxa de Setup/Entrada:</span>
                                 <span className="font-medium">R$ {project.settings.equitySetupFee.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                              </div>
                           )}

                           <div className={`border-t border-${themeColor}-200 pt-1 mt-1 flex justify-between items-end`}>
                              <span className={`text-sm font-bold text-${themeColor}-900`}>Total Inicial:</span>
                              <span className={`text-2xl font-bold text-${themeColor}-700`}>R$ {scenarioB_TotalInitial.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                           </div>

                           {renderPaymentTerms(scenarioB_TotalInitial, `bg-${themeColor}-100 border-${themeColor}-200 text-${themeColor}-900`)}
                        </div>
                     </div>
                  </div>
               </div>
            </div>

            {/* 2. COMPARATIVO DE MODELOS DE NEGÓCIO */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
               {/* OPÇÃO A */}
               <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col h-full opacity-90 hover:opacity-100 transition-opacity p-6">
                  <h3 className="text-xl font-bold text-slate-800 mb-2">Opção A: Propriedade Exclusiva</h3>
                  <div className="flex justify-between text-sm mb-2 items-center">
                     <span className="text-slate-600">Manutenção Mensal</span>
                     <span className="font-semibold text-lg text-slate-800">R$ {project.settings.maintenanceFee.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                  </div>
               </div>

               {/* OPÇÃO B */}
               <div className={`bg-white rounded-xl shadow-lg border-2 border-${themeColor}-500 flex flex-col h-full p-6`}>
                  <h3 className="text-xl font-bold text-slate-800 mb-2">Opção B: {projectType === 'commercial' ? 'Parceria' : 'Revenda'}</h3>
                  {projectType === 'commercial' ? (
                     <div>
                        <span className="font-bold text-indigo-600">{project.settings.equityPercentage}% do Faturamento</span>
                     </div>
                  ) : (
                     <div className="flex justify-between text-sm mb-2 items-center">
                        <span className="text-slate-600">Manutenção Mensal</span>
                        <span className="font-semibold text-lg text-slate-800">R$ {project.settings.maintenanceFee.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                     </div>
                  )}
               </div>
            </div>
         </div>

         {/* ----------------- PRINT VIEW (PDF TEMPLATE) ----------------- */}
         <div id="printable-section" className="hidden print:block font-serif text-black leading-relaxed">

            {/* PAGE 1: CAPA & ESCOPO */}
            <div className="max-w-4xl mx-auto p-8 border border-gray-300 min-h-[1100px] relative flex flex-col">
               {/* HEADER */}
               <div className="flex justify-between items-center border-b-2 border-slate-900 pb-4 mb-8">
                  <div>
                     <h1 className="text-3xl font-bold text-slate-900 tracking-tight">{DISPLAY_AGENCY_NAME}</h1>
                     <p className="text-sm text-slate-500">{DISPLAY_AGENCY_SLOGAN}</p>
                     {agencyWebsite && <p className="text-xs text-blue-600 mt-1">{agencyWebsite}</p>}
                  </div>
                  <div className="text-right">
                     <p className="text-xs text-slate-400">Proposta Gerada em</p>
                     <p className="font-bold">{new Date().toLocaleDateString('pt-BR')}</p>
                  </div>
               </div>

               <div className="text-center mb-8 bg-slate-50 py-8 rounded border border-slate-100">
                  <h2 className="text-4xl font-bold text-slate-800 mb-2">{project.name}</h2>
                  <p className="text-xl text-slate-600 uppercase tracking-widest">Proposta Técnica e Comercial</p>
                  <p className="mt-4 font-medium text-slate-500">
                     Preparado para: <strong className="text-black text-xl">{project.clientName || 'Cliente'}</strong>
                  </p>
                  <div className="mt-6 flex justify-center gap-4">
                     <div className="inline-flex items-center gap-2 bg-slate-900 text-white px-4 py-2 rounded-full text-sm font-medium">
                        <Calendar className="w-4 h-4" />
                        Prazo: ~{estimatedWeeks} Semanas
                     </div>
                  </div>
               </div>

               {/* TECH STACK VISUAL */}
               {selectedStack.length > 0 && (
                  <div className="mb-8 border border-slate-200 rounded p-4 bg-white">
                     <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                        <Layers className="w-4 h-4" /> Tecnologias Selecionadas
                     </h3>
                     <div className="flex flex-wrap gap-2">
                        {selectedStack.map(tech => (
                           <span key={tech} className="bg-slate-100 text-slate-800 px-3 py-1 rounded text-sm font-semibold border border-slate-200">
                              {tech}
                           </span>
                        ))}
                     </div>
                  </div>
               )}

               {/* SECTION 1: ESCOPO */}
               <div className="mb-8">
                  <h3 className="text-lg font-bold border-l-4 border-slate-900 pl-3 mb-4 uppercase text-slate-800">1. Escopo Técnico</h3>
                  <table className="w-full text-sm border-collapse border border-gray-300 mb-4">
                     <thead>
                        <tr className="bg-gray-100">
                           <th className="border border-gray-300 p-2 text-left">Funcionalidade</th>
                           <th className="border border-gray-300 p-2 text-center w-32">Complexidade</th>
                        </tr>
                     </thead>
                     <tbody>
                        {project.features.map(f => (
                           <tr key={f.id}>
                              <td className="border border-gray-300 p-2">
                                 <span className="font-bold text-base block mb-1">{f.name}</span>
                                 {f.aiReasoning && <span className="text-xs text-gray-600 whitespace-pre-line block leading-relaxed">{f.aiReasoning}</span>}
                              </td>
                              <td className="border border-gray-300 p-2 text-center align-middle font-medium">
                                 {Math.ceil((f.estimatedHoursLow + f.estimatedHoursHigh) / 2)} h
                              </td>
                           </tr>
                        ))}
                        <tr className="bg-slate-50 text-slate-600 italic text-xs">
                           <td className="border border-gray-300 p-2 text-right" colSpan={2}>
                              * Estimativas baseadas em complexidade técnica padrão.
                           </td>
                        </tr>
                     </tbody>
                  </table>
               </div>

               {/* SECTION 2: CUSTOS DE TERCEIROS */}
               <div className="mb-8 bg-orange-50 p-4 border border-orange-200 rounded">
                  <h3 className="text-lg font-bold text-orange-900 mb-2 uppercase flex items-center gap-2">
                     <AlertCircle className="w-5 h-5" /> 2. Custos de Infraestrutura (OpEx)
                  </h3>
                  <p className="mb-4 text-justify text-sm text-orange-900">
                     Os valores abaixo referem-se a serviços de terceiros e são de responsabilidade integral do cliente.
                  </p>
                  <table className="w-full text-sm border-collapse border border-orange-200 bg-white">
                     <tbody>
                        {project.expenses.map(e => (
                           <tr key={e.id}>
                              <td className="border border-orange-200 p-2">{e.name}</td>
                              <td className="border border-orange-200 p-2 text-right">R$ {getCostInBRL(e.cost, e.currency).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</td>
                           </tr>
                        ))}
                        <tr className="bg-orange-50 font-bold text-orange-900">
                           <td className="border border-orange-200 p-2 text-right">Total Mensal Est.</td>
                           <td className="border border-orange-200 p-2 text-right">R$ {monthlyExpenses.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</td>
                        </tr>
                     </tbody>
                  </table>
               </div>
            </div>

            {/* PAGE 2: PROPOSTA A (TRADICIONAL) */}
            <div className="break-before-page max-w-4xl mx-auto p-8 border border-gray-300 min-h-[1100px] flex flex-col">
               <div className="flex items-center gap-2 border-b-2 border-slate-900 pb-2 mb-6">
                  <span className="bg-slate-900 text-white font-bold px-3 py-1 text-sm rounded">OPÇÃO A</span>
                  <h2 className="text-2xl font-bold uppercase text-slate-800">Modelo Exclusivo</h2>
               </div>

               <div className="mb-6">
                  <p className="text-justify mb-4 text-gray-700">
                     Contratação tradicional. O cliente detém 100% da propriedade intelectual do código desenvolvido.
                  </p>
               </div>

               <div className="bg-slate-50 p-8 border border-slate-200 mb-8 rounded-lg shadow-sm">
                  <h3 className="font-bold text-lg mb-6 border-b border-slate-300 pb-2 text-slate-800">Detalhamento Financeiro</h3>

                  <div className="space-y-3 mb-6">
                     <div className="flex justify-between items-center text-sm text-slate-600">
                        <span>Desenvolvimento de Software ({avgHours}h)</span>
                        <span>R$ {baseDevCost.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                     </div>
                     <div className="flex justify-between items-center text-sm text-slate-600">
                        <span>Gestão de Projetos, QA & Deploy (+{riskMargin}%)</span>
                        <span>R$ {riskFee.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                     </div>
                     <div className="flex justify-between items-center border-t border-slate-300 pt-2 mt-2">
                        <span className="font-bold text-slate-700 text-lg">Investimento Total</span>
                        <span className="font-bold text-2xl text-slate-900">R$ {devCostFull.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                     </div>
                  </div>

                  <div className="mb-6">
                     {renderPaymentTerms(devCostFull, 'bg-white border border-slate-200 text-slate-800 shadow-sm')}
                  </div>

                  <div className="flex justify-between items-center pt-6 border-t border-slate-300">
                     <span className="font-bold text-slate-700">2. Manutenção Mensal</span>
                     <span className="font-bold text-xl text-blue-800">R$ {project.settings.maintenanceFee.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} / mês</span>
                  </div>
               </div>
            </div>

            {/* PAGE 3: PROPOSTA B (VARIAVEL) */}
            <div className="break-before-page max-w-4xl mx-auto p-8 border border-gray-300 min-h-[1100px] flex flex-col relative overflow-hidden">

               {projectType === 'commercial' ? (
                  // ------- PDF: COMMERCIAL VERSION -------
                  <>
                     <div className="absolute top-10 right-10 opacity-5 pointer-events-none"><HeartHandshake className="w-64 h-64" /></div>
                     <div className="flex items-center gap-2 border-b-2 border-indigo-900 pb-2 mb-6 relative z-10">
                        <span className="bg-indigo-900 text-white font-bold px-3 py-1 text-sm rounded">OPÇÃO B</span>
                        <h2 className="text-2xl font-bold uppercase text-indigo-900">Modelo de Parceria</h2>
                     </div>
                     <div className="bg-indigo-50 p-8 border border-indigo-200 mb-8 rounded-lg shadow-sm relative z-10">
                        <div className="mb-6 pb-6 border-b border-indigo-200 border-dashed">
                           <div className="flex justify-between items-end mb-2">
                              <div>
                                 <span className="font-bold text-indigo-800 block">1. Taxa de Setup</span>
                                 <span className="text-xs text-indigo-600">Investimento Inicial com Desconto de {project.settings.equityDevDiscount}%</span>
                              </div>
                              <span className="font-bold text-2xl text-indigo-900">R$ {scenarioB_TotalInitial.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                           </div>
                           {renderPaymentTerms(scenarioB_TotalInitial, 'bg-white border border-indigo-100 mt-4 text-indigo-900')}
                        </div>
                        <div className="mb-2">
                           <div className="flex justify-between items-center mb-4">
                              <span className="font-bold text-indigo-800 text-lg">2. Success Fee (Mensal)</span>
                              <span className="font-bold text-2xl text-indigo-900 bg-white px-4 py-2 rounded border border-indigo-200 shadow-sm">{project.settings.equityPercentage}% <span className="text-sm font-normal text-gray-500">do Faturamento</span></span>
                           </div>
                        </div>
                     </div>
                  </>
               ) : (
                  // ------- PDF: INTERNAL/RESALE VERSION -------
                  <>
                     <div className="absolute top-10 right-10 opacity-5 pointer-events-none"><Copy className="w-64 h-64" /></div>
                     <div className="flex items-center gap-2 border-b-2 border-emerald-900 pb-2 mb-6 relative z-10">
                        <span className="bg-emerald-900 text-white font-bold px-3 py-1 text-sm rounded">OPÇÃO B</span>
                        <h2 className="text-2xl font-bold uppercase text-emerald-900">Modelo de Licenciamento & Revenda</h2>
                     </div>
                     <div className="bg-emerald-50 p-8 border border-emerald-200 mb-8 rounded-lg shadow-sm relative z-10">
                        <div className="mb-6 pb-6 border-b border-emerald-200 border-dashed">
                           <div className="flex justify-between items-end mb-2">
                              <div>
                                 <span className="font-bold text-emerald-800 block">1. Desenvolvimento (Licenciado)</span>
                                 <span className="text-xs text-emerald-600">Valor com desconto de {project.settings.resaleDiscount}%</span>
                              </div>
                              <span className="font-bold text-2xl text-emerald-900">R$ {scenarioB_TotalInitial.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                           </div>
                           {renderPaymentTerms(scenarioB_TotalInitial, 'bg-white border border-emerald-100 mt-4 text-emerald-900')}
                        </div>

                        <div className="flex justify-between items-center">
                           <span className="font-bold text-emerald-800">2. Manutenção Mensal</span>
                           <span className="font-bold text-xl text-emerald-900">R$ {project.settings.maintenanceFee.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} / mês</span>
                        </div>
                     </div>
                  </>
               )}

               <div className="mt-auto">
                  <h3 className="font-bold text-lg mb-2 text-slate-900">Próximos Passos</h3>
                  <div className="flex gap-4">
                     <div className="flex-1 p-4 border border-gray-300 rounded text-center">
                        <span className="block font-bold text-2xl mb-1 text-gray-300">1</span>
                        <span className="text-sm font-medium">Escolha</span>
                     </div>
                     <div className="flex-1 p-4 border border-gray-300 rounded text-center">
                        <span className="block font-bold text-2xl mb-1 text-gray-300">2</span>
                        <span className="text-sm font-medium">Contrato</span>
                     </div>
                     <div className="flex-1 p-4 border border-gray-300 rounded text-center bg-slate-900 text-white">
                        <span className="block font-bold text-2xl mb-1 text-slate-300">3</span>
                        <span className="text-sm font-medium">Desenvolvimento</span>
                     </div>
                  </div>
               </div>
            </div>

         </div>

      </div>
   );
};