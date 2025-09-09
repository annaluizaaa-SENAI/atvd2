document.addEventListener('DOMContentLoaded', () => {
    const drawCardButton = document.getElementById('drawCardButton');
    const cardDisplay = document.getElementById('card-display');
    
    // Variável para armazenar o ID do baralho
    let deckId = null;

    // Objeto para traduzir naipes e valores das cartas
    const translations = {
        'SPADES': 'Espadas',
        'DIAMONDS': 'Ouros',
        'CLUBS': 'Paus',
        'HEARTS': 'Copas',
        'ACE': 'Ás',
        'KING': 'Rei',
        'QUEEN': 'Dama',
        'JACK': 'Valete',
        'Loading...': 'Sorteando...',
        'error_deck': 'Erro ao criar ou sortear o baralho.'
    };

    // Função para traduzir o valor ou naipe de uma carta
    const translateCard = (text) => {
        return translations[text] || text;
    };

    // Função para criar e embaralhar um novo baralho
    const createNewDeck = async () => {
        try {
            const response = await fetch('https://deckofcardsapi.com/api/deck/new/shuffle/?deck_count=1');
            const data = await response.json();
            deckId = data.deck_id;
            console.log("Novo baralho criado com ID:", deckId);
            return deckId;
        } catch (error) {
            console.error("Erro ao criar o baralho:", error);
            cardDisplay.innerHTML = `<p>Ocorreu um erro: ${translations['error_deck']}</p>`;
        }
    };

    // Função para sortear uma carta aleatória
    const drawCard = async () => {
        cardDisplay.innerHTML = `<p>${translations['Loading...']}</p>`;
        cardDisplay.classList.add('visible');

        // Se não houver um ID de baralho, cria um novo
        if (!deckId) {
            await createNewDeck();
            if (!deckId) return; // Se a criação falhar, sai da função
        }

        try {
            const drawResponse = await fetch(`https://deckofcardsapi.com/api/deck/${deckId}/draw/?count=1`);
            const drawData = await drawResponse.json();

            if (drawData.success && drawData.cards.length > 0) {
                const card = drawData.cards[0];
                displayCard(card);
            } else {
                 // Se não houver mais cartas, cria um novo baralho e tenta de novo
                await createNewDeck();
                drawCard();
            }

        } catch (error) {
            console.error("Erro ao sortear a carta:", error);
            cardDisplay.innerHTML = `<p>Ocorreu um erro: ${translations['error_deck']}</p>`;
        }
    };

    // Função para exibir os detalhes da carta sorteada
    const displayCard = (card) => {
        const cardValue = translateCard(card.value);
        const cardSuit = translateCard(card.suit);

        const cardDetailsHtml = `
            <h2>${cardValue} de ${cardSuit}</h2>
            <img src="${card.image}" alt="${card.value} de ${card.suit}" class="card-image">
        `;
        
        cardDisplay.innerHTML = cardDetailsHtml;
    };

    // Evento de clique para o botão de sorteio
    drawCardButton.addEventListener('click', drawCard);

    // Cria o baralho ao carregar a página
    createNewDeck();
});