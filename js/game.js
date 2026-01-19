$(document).ready(function() {
    let gameBoard = [];
    let flippedCards = [];
    let moveCount = 0;
    let pairsFound = 0;
    let gameStarted = false;
    let gameTimer = null;
    let startTime = null;
    let totalPairs = 0;
    let rows = 4;
    let cols = 4;
    let canFlip = true;

    const animals = [
        '🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼',
        '🐨', '🐯', '🦁', '🐮', '🐷', '🐸', '🐵', '🐔',
        '🐧', '🐦', '🐤', '🦆', '🦅', '🦉', '🦇', '🐺',
        '🐗', '🐴', '🦄', '🐝', '🐛', '🦋', '🐌', '🐞'
    ];

    function initGame() {
        if (!canFlip) {
            return;
        }
        
        rows = parseInt($('#boardRows').val());
        cols = parseInt($('#boardCols').val());
        
        const totalTiles = rows * cols;
        if (totalTiles % 2 !== 0) {
            alert('The total number of tiles (rows × columns) must be even!');
            return;
        }

        gameBoard = [];
        flippedCards = [];
        moveCount = 0;
        pairsFound = 0;
        gameStarted = false;
        canFlip = true;
        totalPairs = totalTiles / 2;
        
        $('#moveCount').text('0');
        $('#pairsFound').text('0');
        $('#gameTime').text('0:00');
        
        if (gameTimer) {
            clearInterval(gameTimer);
            gameTimer = null;
        }

        generateBoard();
        renderBoard();
    }

    function generateBoard() {
        const totalTiles = rows * cols;
        const pairsNeeded = totalTiles / 2;
        
        const selectedAnimals = animals.slice(0, pairsNeeded);
        
        const pairs = [];
        selectedAnimals.forEach(animal => {
            pairs.push(animal);
            pairs.push(animal);
        });
        
        shuffleArray(pairs);
        
        gameBoard = [];
        for (let i = 0; i < rows; i++) {
            gameBoard[i] = [];
            for (let j = 0; j < cols; j++) {
                const index = i * cols + j;
                gameBoard[i][j] = {
                    animal: pairs[index],
                    flipped: false,
                    matched: false,
                    row: i,
                    col: j
                };
            }
        }
    }

    function shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
    }

    function renderBoard() {
        const $board = $('#gameBoard');
        $board.empty();
        
        const boardWidth = $board.width() || $(window).width() * 0.7;
        const gap = 10;
        const padding = 40;
        const availableWidth = boardWidth - padding;
        
        let cardWidth = Math.floor((availableWidth - (gap * (cols - 1))) / cols);
        cardWidth = Math.max(60, Math.min(120, cardWidth));
        const cardHeight = cardWidth;
        
        $board.css('grid-template-columns', `repeat(${cols}, ${cardWidth}px)`);
        
        for (let i = 0; i < rows; i++) {
            for (let j = 0; j < cols; j++) {
                const card = gameBoard[i][j];
                const cardId = `card-${i}-${j}`;
                
                const $card = $('<div>')
                    .addClass('memory-card')
                    .attr('id', cardId)
                    .attr('data-row', i)
                    .attr('data-col', j)
                    .css({
                        'width': cardWidth + 'px',
                        'height': cardHeight + 'px',
                        'max-width': cardWidth + 'px'
                    });
                
                const $inner = $('<div>').addClass('memory-card-inner');
                
                const $front = $('<div>')
                    .addClass('memory-card-front')
                    .html('<i class="fas fa-question"></i>');
                
                const $back = $('<div>')
                    .addClass('memory-card-back')
                    .text(card.animal);
                
                $inner.append($front).append($back);
                $card.append($inner);
                
                if (card.matched) {
                    $card.addClass('matched');
                }
                
                if (card.flipped) {
                    $card.addClass('flipped');
                }
                
                $board.append($card);
            }
        }
        
        $('.memory-card').on('click', handleCardClick);
    }

    function handleCardClick() {
        if (!canFlip) return;
        
        const $card = $(this);
        const row = parseInt($card.attr('data-row'));
        const col = parseInt($card.attr('data-col'));
        const card = gameBoard[row][col];
        
        if (card.flipped || card.matched) return;
        
        if (flippedCards.length === 1 && flippedCards[0].row === row && flippedCards[0].col === col) {
            return;
        }
        
        if (!gameStarted) {
            startGame();
        }
        
        flipCard(row, col);
        
        flippedCards.push({ row, col, card });
        
        if (flippedCards.length === 2) {
            canFlip = false;
            moveCount++;
            $('#moveCount').text(moveCount);
            
            setTimeout(checkMatch, 600);
        }
    }

    function flipCard(row, col) {
        const card = gameBoard[row][col];
        card.flipped = true;
        
        const $card = $(`#card-${row}-${col}`);
        $card.addClass('flipped');
    }

    function checkMatch() {
        const card1 = flippedCards[0];
        const card2 = flippedCards[1];
        const animal1 = gameBoard[card1.row][card1.col].animal;
        const animal2 = gameBoard[card2.row][card2.col].animal;
        
        if (animal1 === animal2) {
            gameBoard[card1.row][card1.col].matched = true;
            gameBoard[card2.row][card2.col].matched = true;
            
            const $card1 = $(`#card-${card1.row}-${card1.col}`);
            const $card2 = $(`#card-${card2.row}-${card2.col}`);
            
            $card1.addClass('matched');
            $card2.addClass('matched');
            
            pairsFound++;
            $('#pairsFound').text(pairsFound);
            
            flippedCards = [];
            canFlip = true;
            
            if (pairsFound === totalPairs) {
                setTimeout(endGame, 500);
            }
        } else {
            setTimeout(() => {
                gameBoard[card1.row][card1.col].flipped = false;
                gameBoard[card2.row][card2.col].flipped = false;
                
                const $card1 = $(`#card-${card1.row}-${card1.col}`);
                const $card2 = $(`#card-${card2.row}-${card2.col}`);
                
                $card1.removeClass('flipped');
                $card2.removeClass('flipped');
                
                flippedCards = [];
                canFlip = true;
            }, 1000);
        }
    }

    function startGame() {
        gameStarted = true;
        startTime = Date.now();
        
        gameTimer = setInterval(() => {
            const elapsed = Math.floor((Date.now() - startTime) / 1000);
            const minutes = Math.floor(elapsed / 60);
            const seconds = elapsed % 60;
            $('#gameTime').text(`${minutes}:${seconds.toString().padStart(2, '0')}`);
        }, 1000);
    }

    function endGame() {
        if (gameTimer) {
            clearInterval(gameTimer);
            gameTimer = null;
        }
        
        const elapsed = Math.floor((Date.now() - startTime) / 1000);
        const minutes = Math.floor(elapsed / 60);
        const seconds = elapsed % 60;
        const timeString = `${minutes}:${seconds.toString().padStart(2, '0')}`;
        
        $('#finalMoves').text(moveCount);
        $('#finalTime').text(timeString);
        
        $('#playerNameModal').val('');
        
        const modal = new bootstrap.Modal(document.getElementById('gameCompleteModal'));
        modal.show();
    }

    function saveScore() {
        const playerName = $('#playerNameModal').val().trim();
        
        if (!playerName) {
            alert('Please enter your name!');
            return;
        }
        
        if (!gameStarted || pairsFound !== totalPairs) {
            alert('Please complete the game first!');
            return;
        }
        
        const elapsed = Math.floor((Date.now() - startTime) / 1000);
        const minutes = Math.floor(elapsed / 60);
        const seconds = elapsed % 60;
        const timeString = `${minutes}:${seconds.toString().padStart(2, '0')}`;
        
        const $saveBtn = $('#saveScoreModalBtn');
        $saveBtn.prop('disabled', true);
        $saveBtn.html('<i class="fas fa-spinner fa-spin"></i> Saving...');
        
        $.ajax({
            url: 'php/save_score.php',
            method: 'POST',
            data: {
                name: playerName,
                moves: moveCount,
                time: elapsed,
                timeString: timeString,
                rows: rows,
                cols: cols
            },
            success: function(response) {
                try {
                    const result = JSON.parse(response);
                    if (result.success) {
                        const modal = bootstrap.Modal.getInstance(document.getElementById('gameCompleteModal'));
                        modal.hide();
                        loadFooterScores();
                        alert('Score saved successfully!');
                    } else {
                        alert('Error saving score: ' + result.message);
                    }
                } catch (e) {
                    const modal = bootstrap.Modal.getInstance(document.getElementById('gameCompleteModal'));
                    modal.hide();
                    loadFooterScores();
                    alert('Score saved!');
                }
            },
            error: function() {
                alert('Error connecting to server. Score may not be saved.');
            },
            complete: function() {
                $saveBtn.prop('disabled', false);
                $saveBtn.html('<i class="fas fa-save"></i> Save Score');
            }
        });
    }

    function loadHighScores() {
        $('#scoresList').html('<p class="text-center"><span class="spinner-border spinner-border-sm"></span> Loading scores...</p>');
        
        $.ajax({
            url: 'php/get_scores.php',
            method: 'GET',
            dataType: 'json',
            success: function(scores) {
                if (Array.isArray(scores)) {
                    displayScores(scores);
                    displayScoresInFooter(scores);
                } else {
                    $('#scoresList').html('<p class="text-center text-danger">Invalid response format.</p>');
                }
            },
            error: function(xhr, status, error) {
                console.error('Error loading scores:', status, error);
                let errorMsg = 'Error connecting to server.';
                if (xhr.status === 404) {
                    errorMsg = 'Scores file not found. Play a game to create scores!';
                } else if (xhr.status === 500) {
                    errorMsg = 'Server error. Please try again later.';
                }
                $('#scoresList').html(`<p class="text-center text-danger">${errorMsg}</p>`);
            }
        });
    }

    function loadFooterScores() {
        $('#footerScoresList').html('<p class="text-center text-muted"><span class="spinner-border spinner-border-sm"></span> Loading scores...</p>');
        
        $.ajax({
            url: 'php/get_scores.php',
            method: 'GET',
            dataType: 'json',
            success: function(scores) {
                if (Array.isArray(scores)) {
                    displayScoresInFooter(scores);
                } else {
                    $('#footerScoresList').html('<p class="text-center text-danger">Invalid response format.</p>');
                }
            },
            error: function(xhr, status, error) {
                console.error('Error loading scores:', status, error);
                let errorMsg = 'Error connecting to server.';
                if (xhr.status === 404) {
                    errorMsg = 'Scores file not found. Play a game to create scores!';
                } else if (xhr.status === 500) {
                    errorMsg = 'Server error. Please try again later.';
                }
                $('#footerScoresList').html(`<p class="text-center text-danger">${errorMsg}</p>`);
            }
        });
    }

    function displayScores(scores) {
        if (!scores || scores.length === 0) {
            $('#scoresList').html('<p class="text-center text-muted">No scores yet. Be the first!</p>');
            return;
        }
        
        let html = '<table class="table table-striped table-hover"><thead><tr>';
        html += '<th>Rank</th><th>Name</th><th>Moves</th><th>Time</th><th>Board Size</th><th>Date</th>';
        html += '</tr></thead><tbody>';
        
        scores.forEach((score, index) => {
            html += '<tr>';
            html += `<td>${index + 1}</td>`;
            html += `<td>${escapeHtml(score.name)}</td>`;
            html += `<td>${score.moves}</td>`;
            html += `<td>${score.timeString}</td>`;
            html += `<td>${score.rows}×${score.cols}</td>`;
            html += `<td>${score.date}</td>`;
            html += '</tr>';
        });
        
        html += '</tbody></table>';
        $('#scoresList').html(html);
    }

    function displayScoresInFooter(scores) {
        if (!scores || scores.length === 0) {
            $('#footerScoresList').html('<p class="text-center text-muted">No scores yet. Be the first!</p>');
            return;
        }
        
        let html = '<table class="table table-striped table-hover table-sm mb-0"><thead><tr>';
        html += '<th>Rank</th><th>Name</th><th>Moves</th><th>Time</th><th>Board Size</th><th>Date</th>';
        html += '</tr></thead><tbody>';
        
        scores.forEach((score, index) => {
            html += '<tr>';
            html += `<td><strong>${index + 1}</strong></td>`;
            html += `<td>${escapeHtml(score.name)}</td>`;
            html += `<td>${score.moves}</td>`;
            html += `<td>${score.timeString}</td>`;
            html += `<td>${score.rows}×${score.cols}</td>`;
            html += `<td>${score.date}</td>`;
            html += '</tr>';
        });
        
        html += '</tbody></table>';
        $('#footerScoresList').html(html);
    }

    function escapeHtml(text) {
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return text.replace(/[&<>"']/g, m => map[m]);
    }

    $(window).on('resize', function() {
        if (gameBoard.length > 0) {
            renderBoard();
        }
    });

    $('#resetBtn').on('click', initGame);
    $('#saveScoreModalBtn').on('click', saveScore);
    
    $('#playerNameModal').on('keypress', function(e) {
        if (e.which === 13) {
            e.preventDefault();
            saveScore();
        }
    });
    
    $('#refreshScoresBtn').on('click', function() {
        const $btn = $(this);
        $btn.prop('disabled', true);
        $btn.html('<i class="fas fa-sync-alt fa-spin"></i> Refreshing...');
        
        loadFooterScores();
        
        setTimeout(() => {
            $btn.prop('disabled', false);
            $btn.html('<i class="fas fa-sync-alt"></i> Refresh');
        }, 1000);
    });

    initGame();
    loadFooterScores();
});
