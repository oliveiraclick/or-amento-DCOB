import { GoogleGenAI } from "@google/genai";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export interface EstimateResult {
  low: number;
  high: number;
  reasoning: string;
  sources: { uri: string; title: string }[];
}

// ... (imports remain)

export const estimateFeatureEffort = async (
  featureName: string,
  techStack: string,
  projectContext?: string
): Promise<EstimateResult> => {
  try {
    const contextPrompt = projectContext
      ? `CONTEXTO DO PROJETO: Trata-se de um "${projectContext}". Leve isso em conta para a complexidade (ex: Fintech exige mais segurança que um Blog).`
      : "";

    const prompt = `
      Atue como um Engenheiro de Software Sênior e Gerente de Projetos.
      ${contextPrompt}
      Eu preciso estimar o tempo de desenvolvimento para a seguinte funcionalidade: "${featureName}".
      O projeto utiliza a seguinte stack tecnológica: ${techStack || "React, Node.js, Banco de dados SQL"}.

      Use a Pesquisa do Google para encontrar benchmarks recentes e detalhes técnicos de implementação.

      Sua resposta deve ter duas partes distintas:
      
      PARTE 1: DESCRIÇÃO TÉCNICA DE ESCOPO (Para Contrato)
      Escreva um parágrafo detalhado descrevendo O QUE será desenvolvido (ex: endpoints de API, interfaces, modelagem de dados, integrações).
      REGRAS CRITICAS PARA A DESCRIÇÃO:
      - Use linguagem técnica e profissional.
      - NÃO mencione horas, dias, semanas ou estimativas de tempo nesta descrição.
      - NÃO mencione preços.
      - Foque apenas no esforço técnico e complexidade.
      - Adapte a complexidade ao CONTEXTO DO PROJETO fornecido.

      PARTE 2: ESTIMATIVA NUMÉRICA (Cálculo Interno)
      Com base na pesquisa e no contexto, defina o tempo mínimo e máximo em horas.

      IMPORTANTE: No final da sua resposta, inclua um bloco de resumo estritamente neste formato para facilitar a leitura pelo sistema:
      |||MIN: <número>|||MAX: <número>|||
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    // ... (rest of the logic remains the same until the next function)
    const text = response.text || "";

    // Extract Logic using Regex based on the strict format requested
    const minMatch = text.match(/\|\|\|MIN:\s*(\d+)\|\|\|/);
    const maxMatch = text.match(/\|\|\|MAX:\s*(\d+)\|\|\|/);

    let low = minMatch ? parseInt(minMatch[1], 10) : 0;
    let high = maxMatch ? parseInt(maxMatch[1], 10) : 0;

    // AJUSTE DE ESCOPO: Divisor alterado para 7 conforme solicitação do usuário
    if (low > 0) low = Math.ceil(low / 7);
    if (high > 0) high = Math.ceil(high / 7);

    // Extract sources if available
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const sources = chunks
      .filter((c: any) => c.web)
      .map((c: any) => ({
        uri: c.web.uri,
        title: c.web.title,
      }));

    // Clean the reasoning text
    let reasoning = text.replace(/\|\|\|MIN:\s*\d+\|\|\|MAX:\s*\d+\|\|\|/g, '').trim();
    reasoning = reasoning.replace(/PARTE 1:.*?(\n|$)/i, '').replace(/PARTE 2:.*?(\n|$)/i, '').trim();

    return {
      low: low > 0 ? low : 2,
      high: high > 0 ? high : 5,
      reasoning: reasoning,
      sources,
    };

  } catch (error) {
    console.error("Error calling Gemini:", error);
    return {
      low: 0,
      high: 0,
      reasoning: "Desenvolvimento da funcionalidade conforme requisitos padrão de mercado.",
      sources: []
    };
  }
};

export const suggestTechStack = async (
  featureNames: string[],
  availableOptions: string[],
  projectContext?: string
): Promise<string[]> => {
  if (featureNames.length === 0) return [];

  try {
    const contextPrompt = projectContext
      ? `CONTEXTO DO NEGÓCIO: O projeto é um "${projectContext}".`
      : "";

    const prompt = `
      Atue como um Arquiteto de Software (CTO).
      ${contextPrompt}
      Analise a seguinte lista de funcionalidades de um projeto:
      ${JSON.stringify(featureNames)}

      Com base nessas funcionalidades e no CONTEXTO DO NEGÓCIO, selecione quais tecnologias da lista abaixo são NECESSÁRIAS ou RECOMENDADAS.
      
      Lista de Tecnologias Disponíveis:
      ${JSON.stringify(availableOptions)}

      Regras:
      1. Se o projeto mencionar "Mobile", "App", "Android" ou "iOS" (ou se for comum para esse tipo de contexto), considere "React Native".
      2. Adapte a escolha do banco de dados ao contexto (ex: Dados relacionais complexos = PostgreSQL).
      3. Se mencionar arquivos/imagens, selecione "AWS" ou "Firebase".
      
      Retorne APENAS um Array JSON com as strings exatas da lista de disponíveis. Nada mais.
      Exemplo de resposta: ["React", "Node.js", "PostgreSQL"]
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });

    const text = response.text || "[]";
    const cleanJson = text.replace(/```json|```/g, '').trim();

    return JSON.parse(cleanJson);
  } catch (error) {
    console.error("Error suggesting stack:", error);
    return [];
  }
};
