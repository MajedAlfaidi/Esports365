
"use strict";

const DEMO_MATCHES = [
    { game: 'VALORANT', a: 'Falcon Core', b: 'Nova Pulse', date: '2026-11-08', time: '19:00', platform: 'Twitch (demo)', status: 'upcoming', score: '—' },
    { game: 'Rocket League', a: 'Orbit GG', b: 'Cyber Lions', date: '2026-11-10', time: '20:30', platform: 'YouTube (demo)', status: 'upcoming', score: '—' },
    { game: 'Counter-Strike 2', a: 'Apex Titans', b: 'Team Horizon', date: '2026-11-12', time: '18:00', platform: 'Twitch (demo)', status: 'upcoming', score: '—' },
    { game: 'VALORANT', a: 'Nova Pulse', b: 'Apex Titans', date: '2026-10-27', time: '19:00', platform: 'YouTube (demo)', status: 'completed', score: '2 - 1' },
    { game: 'Rocket League', a: 'Falcon Core', b: 'Orbit GG', date: '2026-10-24', time: '21:00', platform: 'Twitch (demo)', status: 'completed', score: '3 - 2' },
    { game: 'Counter-Strike 2', a: 'Cyber Lions', b: 'Team Horizon', date: '2026-10-22', time: '19:30', platform: 'YouTube (demo)', status: 'completed', score: '0 - 2' }
];

const GAME_TEAMS = {
    'VALORANT': ['Falcon Core', 'Nova Pulse', 'Apex Titans'],
    'Rocket League': ['Orbit GG', 'Cyber Lions', 'Falcon Core'],
    'Counter-Strike 2': ['Apex Titans', 'Team Horizon', 'Cyber Lions']
};

const $ = id => document.getElementById(id);

function safeGet(k) {
    try {
        return localStorage.getItem(k) || '';
    } catch (e) {
        return '';
    }
}

function safeSet(k, v) {
    try {
        localStorage.setItem(k, v);
    } catch (e) { }
}

function esc(s) {
    return String(s).replace(/[&<>"']/g, c => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[c]));
}

function showFeedback(node, msg, isError) {
    if (!node) return;

    node.textContent = msg;
    node.className = 'feedback' + (isError ? ' error' : '');
    node.hidden = false;
}

function matchCard(m) {
    return `<article class="card match-card">
        <div class="badge-row">
            <span class="tag">${esc(m.game)}</span>
            <span class="tag ${m.status === 'upcoming' ? 'gold' : ''}">
                ${m.status === 'upcoming' ? 'Upcoming' : 'Final'}
            </span>
        </div>
        <div class="match-teams">
            <span>${esc(m.a)}</span>
            <span class="match-vs">
                ${m.status === 'upcoming' ? 'VS' : esc(m.score)}
            </span>
            <span>${esc(m.b)}</span>
        </div>
        <div class="match-meta">
            ${esc(m.date)} · ${esc(m.time)} (demo time) · ${esc(m.platform)}
        </div>
    </article>`;
}

function renderMatchCards(id, matches) {
    const node = $(id);

    if (node) {
        node.innerHTML = matches.length
            ? matches.map(matchCard).join('')
            : '<p class="empty">No demo matches match the filters.</p>';
    }
}

function initHome() {
    const game = safeGet('esports365_game');
    const team = safeGet('esports365_team');

    if ($('favorite-name')) {
        $('favorite-name').textContent = team || 'Not selected yet';
    }

    if ($('favorite-game')) {
        $('favorite-game').textContent = game || 'Choose your favorite team';
    }

    const upcoming = DEMO_MATCHES.filter(m => m.status === 'upcoming');

    renderMatchCards('upcoming-cards', upcoming);

    const results = DEMO_MATCHES.filter(m => m.status === 'completed');
    const body = $('results-body');

    if (body) {
        body.innerHTML = results.map(m => `
            <tr>
                <td>${esc(m.game)}</td>
                <td>${esc(m.a)} vs ${esc(m.b)}</td>
                <td>${esc(m.score)}</td>
                <td>${esc(m.date)}</td>
            </tr>
        `).join('');
    }

    if ($('total-games')) $('total-games').textContent = '3';

    if ($('total-upcoming')) {
        $('total-upcoming').textContent = String(upcoming.length);
    }
}

function initFeaturedGame() {
    const games = {
        valorant: {
            title: 'VALORANT',
            image: '/img/valorant-feature.jpg',
            description: 'Explore tactical gameplay and competitive team matches.'
        },
        rocket: {
            title: 'Rocket League',
            image: '/img/rocket-feature.jpg',
            description: 'Experience high-speed car football and competitive action.'
        },
        cs2: {
            title: 'Counter-Strike 2',
            image: '/img/cs2-feature.jpg',
            description: 'Discover tactical gameplay and competitive team strategies.'
        }
    };

    const image = $('featured-image');
    const title = $('featured-title');
    const description = $('featured-description');
    const buttons = document.querySelectorAll('#featured-game [data-game]');

    if (!image || !title || !description) return;

    buttons.forEach(button => {
        button.addEventListener('click', () => {
            const game = games[button.dataset.game];

            if (!game) return;

            image.src = game.image;
            image.alt = game.title + ' game artwork';
            title.textContent = game.title;
            description.textContent = game.description;

            buttons.forEach(item => item.classList.remove('active'));
            button.classList.add('active');
        });
    });
}

// Updated for ASP.NET Forms Processing
function initChoose() {
    const game = $('game-select');
    const team = $('team-select');
    const form = $('favorite-form');

    if (!game || !team || !form) return;

    function update() {
        const names = GAME_TEAMS[game.value] || [];

        team.innerHTML =
            '<option value="">Select a team</option>' +
            names.map(t =>
                `<option value="${esc(t)}">${esc(t)}</option>`
            ).join('');
    }

    game.addEventListener('change', update);

    update();
}

// Updated to use matches rendered from SQL Server by Razor Pages
function initMatches() {
    const search = $('match-search');
    const game = $('match-game');
    const state = $('match-status');
    const suggestions = $('team-suggestions');
    const grid = $('matches-grid');

    if (!grid) return;

    const cards = Array.from(
        grid.querySelectorAll('.match-card')
    );

    const teams = new Set();

    cards.forEach(card => {
        const teamA = card.dataset.teamA || '';
        const teamB = card.dataset.teamB || '';

        if (teamA) teams.add(teamA);
        if (teamB) teams.add(teamB);
    });

    if (suggestions) {
        suggestions.innerHTML = [...teams].map(team =>
            `<option value="${esc(team)}"></option>`
        ).join('');
    }

    function update() {
        const query = (search?.value || '').toLowerCase().trim();
        const selectedGame = game?.value || '';
        const selectedStatus = state?.value || '';

        let visibleCount = 0;

        cards.forEach(card => {
            const matchesGame =
                !selectedGame ||
                card.dataset.game === selectedGame;

            const matchesStatus =
                !selectedStatus ||
                card.dataset.status === selectedStatus;

            const searchableText = [
                card.dataset.game || '',
                card.dataset.teamA || '',
                card.dataset.teamB || '',
                card.dataset.platform || ''
            ].join(' ').toLowerCase();

            const matchesSearch =
                !query || searchableText.includes(query);

            const visible =
                matchesGame && matchesStatus && matchesSearch;

            card.hidden = !visible;

            if (visible) {
                visibleCount++;
            }
        });

        let emptyMessage = grid.querySelector('.empty');

        if (visibleCount === 0) {
            if (!emptyMessage) {
                emptyMessage = document.createElement('p');
                emptyMessage.className = 'empty';
                emptyMessage.textContent = 'No matches match the filters.';
                grid.appendChild(emptyMessage);
            }

            emptyMessage.hidden = false;
        } else if (emptyMessage) {
            emptyMessage.hidden = true;
        }

        if ($('match-count')) {
            $('match-count').textContent =
                `${visibleCount} matches`;
        }
    }

    [search, game, state].forEach(element => {
        if (element) {
            element.addEventListener(
                element === search ? 'input' : 'change',
                update
            );
        }
    });

    update();
}

function initAuth() {
    const form = $('auth-form');

    if (!form) return;

    form.addEventListener('submit', function (e) {
        e.preventDefault();

        const name = $('name');
        const email = $('email');
        const pwd = $('password');
        const confirm = $('confirmPassword');
        const feedback = $('auth-feedback');

        if (!form.checkValidity()) {
            form.reportValidity();
            return;
        }

        if (name && name.value.trim().length < 3) {
            showFeedback(feedback, 'Name must contain at least 3 characters.', true);
            name.focus();
            return;
        }

        if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
            showFeedback(feedback, 'Please enter a valid email address.', true);
            email.focus();
            return;
        }

        if (pwd && pwd.value.length < 6) {
            showFeedback(feedback, 'Password must contain at least 6 characters.', true);
            pwd.focus();
            return;
        }

        if (confirm && pwd.value !== confirm.value) {
            showFeedback(feedback, 'Passwords do not match.', true);
            confirm.focus();
            return;
        }

        if (name) {
            safeSet('esports365_display_name', name.value.trim());
        }

        showFeedback(
            feedback,
            'Validation successful! Demo mode: no real account has been created.',
            false
        );

        const page = document.body.dataset.page;
        const defaultNext = page === 'signup' ? '/ChooseTeam' : '/Home';
        const next = form.dataset.next || defaultNext;

        setTimeout(function () {
            window.location.href = next;
        }, 1000);
    });
}

document.addEventListener('DOMContentLoaded', () => {
    const page = document.body.dataset.page;

    if (page === 'home') {
        initHome();
        initFeaturedGame();
    }

    if (page === 'choose') initChoose();

    if (page === 'matches') initMatches();

    if (page === 'login' || page === 'signup') initAuth();
});
