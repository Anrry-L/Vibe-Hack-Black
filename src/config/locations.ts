// Cidades e bairros iniciais (Recife e Região Metropolitana).

export const LOCATIONS: Record<string, string[]> = {
  Recife: [
    'Boa Vista',
    'Bairro do Recife',
    'Santo Amaro',
    'Casa Amarela',
    'Nova Descoberta',
    'Alto José do Pinho',
    'Água Fria',
    'Várzea',
    'Ibura',
    'Boa Viagem',
    'São José',
    'Santo Antônio',
  ],
  Olinda: ['Sítio Histórico', 'Amaro Branco', 'Guadalupe', 'Peixinhos', 'Rio Doce'],
  'Jaboatão dos Guararapes': ['Prazeres', 'Piedade', 'Cavaleiro'],
  Igarassu: ['Centro', 'Cruz de Rebouças'],
}

export const CITIES = Object.keys(LOCATIONS)
