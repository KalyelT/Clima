// script.js - busca de clima usando API Open‑Meteo (não precisa de chave)
// Abordagem: primeiro usa geocoding para obter lat/lon da cidade, depois consulta clima.

const botaoPesquisar = document.getElementById('pesquisarBtn');
const entradaCidade = document.getElementById('cidadeInput');
const areaResultado = document.getElementById('resultado');

// Mapeia códigos de tempo do Open-Meteo para descrições simples
const descricaoTempo = {
    0: 'Céu limpo',
    1: 'Parcialmente nublado',
    2: 'Nublado',
    3: 'Nublado',
    45: 'Neblina',
    48: 'Geada',
    51: 'Chuvisco leve',
    53: 'Chuvisco moderado',
    55: 'Chuvisco forte',
    61: 'Chuva leve',
    63: 'Chuva moderada',
    65: 'Chuva forte',
    71: 'Neve leve',
    73: 'Neve moderada',
    75: 'Neve forte',
    80: 'Chuva fraca',
    81: 'Chuva intensa',
    82: 'Chuva muito intensa',
    95: 'Tempestade',
    96: 'Tempestade com granizo',
    99: 'Tempestade com granizo'
};

// Obtém coordenadas a partir do nome da cidade
async function geocodificar(cidade) {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cidade)}&count=1&language=pt`;
    const resp = await fetch(url);
    if (!resp.ok) throw new Error('Erro na geocodificação');
    const dados = await resp.json();
    if (!dados.results || dados.results.length === 0) {
        throw new Error('Cidade não encontrada');
    }
    return dados.results[0]; // retorna primeiro resultado
}

// Faz a chamada ao serviço de clima
async function buscarClima(cidade) {
    try {
        const lugar = await geocodificar(cidade);
        const lat = lugar.latitude;
        const lon = lugar.longitude;
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&temperature_unit=celsius&timezone=auto`;
        const resp = await fetch(url);
        if (!resp.ok) throw new Error('Falha ao obter dados meteorológicos');
        const dados = await resp.json();
        mostrarResultado(lugar, dados.current_weather);
    } catch (erro) {
        areaResultado.textContent = erro.message;
    }
}

// Exibe os dados retornados pela API
function mostrarResultado(lugar, clima) {
    const nome = lugar.name + (lugar.country ? `, ${lugar.country}` : '');
    const temp = clima.temperature;
    const codigo = clima.weathercode;
    const desc = descricaoTempo[codigo] || 'Tempo desconhecido';
    
    areaResultado.innerHTML = `
        <h2>${nome}</h2>
        <p>${temp.toFixed(1)} °C - ${desc}</p>
    `;
}

// Evento de clique do botão
botaoPesquisar.addEventListener('click', () => {
    const cidade = entradaCidade.value.trim();
    if (cidade === '') {
        areaResultado.textContent = 'Digite o nome de uma cidade.';
        return;
    }
    areaResultado.textContent = 'Carregando...';
    buscarClima(cidade);
});


