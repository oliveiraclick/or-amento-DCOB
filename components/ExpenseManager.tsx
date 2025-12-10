
import React, { useState } from 'react';
import { Expense } from '../types';
import { Server, Globe, Database, Shield, Plus, X, DollarSign } from 'lucide-react';

interface ExpenseManagerProps {
  expenses: Expense[];
  setExpenses: React.Dispatch<React.SetStateAction<Expense[]>>;
  exchangeRate: number;
}

const CATEGORIES = [
  { id: 'server', label: 'Servidor / Hospedagem', icon: Server },
  { id: 'database', label: 'Banco de Dados', icon: Database },
  { id: 'domain', label: 'Domínio', icon: Globe },
  { id: 'security', label: 'Segurança / SSL', icon: Shield },
];

export const ExpenseManager: React.FC<ExpenseManagerProps> = ({ expenses, setExpenses, exchangeRate }) => {
  const [newExpense, setNewExpense] = useState<Partial<Expense>>({
    category: 'server',
    frequency: 'monthly',
    currency: 'BRL',
  });

  const addExpense = () => {
    if (!newExpense.name || !newExpense.cost) return;
    
    setExpenses([...expenses, {
      id: crypto.randomUUID(),
      name: newExpense.name,
      cost: Number(newExpense.cost),
      currency: newExpense.currency as 'BRL' | 'USD' || 'BRL',
      frequency: newExpense.frequency as 'monthly' | 'yearly',
      category: newExpense.category as any,
    }]);
    setNewExpense({ ...newExpense, name: '', cost: 0 });
  };

  const removeExpense = (id: string) => {
    setExpenses(expenses.filter(e => e.id !== id));
  };

  const calculateMonthlyBRL = (expense: Expense) => {
    let cost = expense.cost;
    // Converter para Reais se for Dólar
    if (expense.currency === 'USD') {
      cost = cost * exchangeRate;
    }

    if (expense.frequency === 'monthly') return cost;
    if (expense.frequency === 'yearly') return cost / 12;
    return 0; // One-time expenses não contam no total mensal recorrente
  };

  const monthlyTotalBRL = expenses.reduce((acc, curr) => acc + calculateMonthlyBRL(curr), 0);

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 h-full">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-800 flex items-center gap-2">
            <Database className="w-5 h-5 text-indigo-600" />
            Despesas do Cliente (OpEx)
          </h2>
          <p className="text-sm text-slate-500">
            Custos recorrentes que o cliente pagará diretamente aos fornecedores.
          </p>
        </div>
        <div className="bg-green-50 px-3 py-1 rounded text-xs text-green-700 font-medium border border-green-200">
           Cotação Hoje: US$ 1 = R$ {exchangeRate.toFixed(2)}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-2 mb-6 p-4 bg-slate-50 rounded-lg border border-slate-200">
        <div className="md:col-span-4">
          <label className="block text-xs font-semibold text-slate-500 mb-1 uppercase">Item</label>
          <input
            type="text"
            placeholder="Ex: AWS EC2, Vercel Pro, OpenAI API"
            className="w-full border border-slate-300 rounded px-3 py-2 text-sm"
            value={newExpense.name || ''}
            onChange={e => setNewExpense({...newExpense, name: e.target.value})}
          />
        </div>
        <div className="md:col-span-3">
          <label className="block text-xs font-semibold text-slate-500 mb-1 uppercase">Categoria</label>
          <select 
            className="w-full border border-slate-300 rounded px-3 py-2 text-sm"
            value={newExpense.category}
            onChange={e => setNewExpense({...newExpense, category: e.target.value as any})}
          >
            {CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
            <option value="other">Outros</option>
          </select>
        </div>
        <div className="md:col-span-2">
           <label className="block text-xs font-semibold text-slate-500 mb-1 uppercase">Moeda</label>
           <select 
            className="w-full border border-slate-300 rounded px-3 py-2 text-sm font-medium"
            value={newExpense.currency}
            onChange={e => setNewExpense({...newExpense, currency: e.target.value as any})}
          >
            <option value="BRL">R$ (Real)</option>
            <option value="USD">US$ (Dólar)</option>
          </select>
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs font-semibold text-slate-500 mb-1 uppercase">Valor</label>
          <input
            type="number"
            placeholder="0.00"
            className="w-full border border-slate-300 rounded px-3 py-2 text-sm"
            value={newExpense.cost || ''}
            onChange={e => setNewExpense({...newExpense, cost: parseFloat(e.target.value)})}
          />
        </div>
        <div className="md:col-span-1 flex items-end">
          <button 
            onClick={addExpense}
            disabled={!newExpense.name || !newExpense.cost}
            className="w-full bg-indigo-600 text-white p-2 rounded hover:bg-indigo-700 disabled:opacity-50 flex justify-center items-center h-[38px]"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>
        <div className="md:col-span-12 mt-2">
           <label className="block text-xs font-semibold text-slate-500 mb-1 uppercase">Frequência</label>
           <div className="flex gap-4">
             <label className="flex items-center gap-2 cursor-pointer">
               <input type="radio" name="freq" 
                 checked={newExpense.frequency === 'monthly'} 
                 onChange={() => setNewExpense({...newExpense, frequency: 'monthly'})} 
               />
               <span className="text-sm">Mensal</span>
             </label>
             <label className="flex items-center gap-2 cursor-pointer">
               <input type="radio" name="freq" 
                 checked={newExpense.frequency === 'yearly'} 
                 onChange={() => setNewExpense({...newExpense, frequency: 'yearly'})} 
               />
               <span className="text-sm">Anual</span>
             </label>
             <label className="flex items-center gap-2 cursor-pointer">
               <input type="radio" name="freq" 
                 checked={newExpense.frequency === 'one-time'} 
                 onChange={() => setNewExpense({...newExpense, frequency: 'one-time'})} 
               />
               <span className="text-sm">Único</span>
             </label>
           </div>
        </div>
      </div>

      <div className="space-y-3 max-h-[400px] overflow-y-auto">
        {expenses.map(expense => {
          const CatIcon = CATEGORIES.find(c => c.id === expense.category)?.icon || Globe;
          const isUSD = expense.currency === 'USD';
          const convertedCost = isUSD ? expense.cost * exchangeRate : expense.cost;

          return (
            <div key={expense.id} className="flex items-center justify-between p-3 border-b border-slate-100 last:border-0 hover:bg-slate-50 rounded transition">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${isUSD ? 'bg-green-100 text-green-700' : 'bg-indigo-50 text-indigo-600'}`}>
                  {isUSD ? <DollarSign className="w-4 h-4" /> : <CatIcon className="w-4 h-4" />}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-slate-800">{expense.name}</p>
                    {isUSD && <span className="text-[10px] bg-green-100 text-green-800 px-1 rounded border border-green-200">USD</span>}
                  </div>
                  <p className="text-xs text-slate-500 capitalize">{expense.category} • {expense.frequency === 'monthly' ? 'Mensal' : expense.frequency === 'yearly' ? 'Anual' : 'Único'}</p>
                </div>
              </div>
              <div className="flex items-center gap-4 text-right">
                <div>
                  <div className="font-semibold text-slate-700">
                    {expense.currency === 'USD' ? 'US$' : 'R$'} {expense.cost.toFixed(2)}
                  </div>
                  {isUSD && (
                    <div className="text-xs text-slate-400">
                      ~ R$ {convertedCost.toFixed(2)}
                    </div>
                  )}
                </div>
                <button onClick={() => removeExpense(expense.id)} className="text-slate-400 hover:text-red-500">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-6 pt-6 border-t border-slate-200">
        <div className="flex justify-between items-center">
          <div>
            <span className="text-slate-500 block">Custo Recorrente Total (Est. Mensal)</span>
            <span className="text-xs text-slate-400">Convertido para Real</span>
          </div>
          <span className="text-2xl font-bold text-slate-800">R$ {monthlyTotalBRL.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
        </div>
      </div>
    </div>
  );
};
