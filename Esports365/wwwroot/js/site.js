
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

        const saved = safeGet('esports365_team');

        if (names.includes(saved)) {
            team.value = saved;
        }
    }

    game.addEventListener('change', update);

    if (GAME_TEAMS[safeGet('esports365_game')]) {
        game.value = safeGet('esports365_game');
    }

    update();

    form.addEventListener('submit', e => {
        e.preventDefault();

        if (!form.reportValidity()) return;

        safeSet('esports365_game', game.value);
        safeSet('esports365_team', team.value);

        showFeedback(
            $('favorite-message'),
            `Saved ${team.value} as your favorite ${game.value} team (in this browser).`,
            false
        );

        const next = form.dataset.next || '/Home';

        setTimeout(() => {
            window.location.href = next;
        }, 500);
    });
}

function initMatches() {
    const search = $('match-search');
    const game = $('match-game');
    const state = $('match-status');
    const suggestions = $('team-suggestions');

    if (suggestions) {
        suggestions.innerHTML = [
            ...new Set(DEMO_MATCHES.flatMap(m => [m.a, m.b]))
        ].map(x =>
            `<option value="${esc(x)}"></option>`
        ).join('');
    }

    function update() {
        let items = DEMO_MATCHES.filter(m =>
            (!game || !game.value || m.game === game.value) &&
            (!state || !state.value || m.status === state.value)
        );

        const q = (search?.value || '').toLowerCase().trim();

        if (q) {
            items = items.filter(m =>
                [m.game, m.a, m.b, m.platform]
                    .some(s => s.toLowerCase().includes(q))
            );
        }

        renderMatchCards('matches-grid', items);

        if ($('match-count')) {
            $('match-count').textContent = `${items.length} demo matches`;
        }
    }

    [search, game, state].forEach(el =>
        el && el.addEventListener(
            el === search ? 'input' : 'change',
            update
        )
    );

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
