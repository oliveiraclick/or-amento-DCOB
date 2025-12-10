
export const fetchDollarRate = async (): Promise<number> => {
  try {
    const response = await fetch('https://economia.awesomeapi.com.br/last/USD-BRL');
    const data = await response.json();
    if (data.USDBRL && data.USDBRL.bid) {
      return parseFloat(data.USDBRL.bid);
    }
    return 5.50; // Fallback seguro
  } catch (error) {
    console.error("Erro ao buscar cotação do dólar:", error);
    return 5.50; // Fallback seguro
  }
};
