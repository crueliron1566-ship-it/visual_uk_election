// Main application logic
const App = {
    currentView: 'overview',

    async init() {
        console.log('Initializing UK Elections Visualization...');
        
        // Load data
        try {
            await Promise.all([
                DataLoader.loadHistoricalData(),
                DataLoader.loadGE2024Data()
            ]);
            console.log('All data loaded successfully');
            
            // Initialize UI
            this.setupNavigation();
            this.populateElectionSelect();
            this.renderOverview();
            this.setupEventListeners();
            
        } catch (error) {
            console.error('Error initializing app:', error);
            this.showError('Failed to load election data. Please refresh the page.');
        }
    },

    setupNavigation() {
        const navButtons = document.querySelectorAll('.nav-btn');
        navButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                const view = btn.dataset.view;
                this.switchView(view);
            });
        });
    },

    switchView(viewName) {
        // Update navigation buttons
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.view === viewName);
        });

        // Update sections
        document.querySelectorAll('.view-section').forEach(section => {
            section.classList.toggle('active', section.id === viewName);
        });

        this.currentView = viewName;

        // Render view-specific content
        switch(viewName) {
            case 'overview':
                this.renderOverview();
                break;
            case 'historical':
                this.renderHistorical();
                break;
            case '2024':
                this.render2024();
                break;
            case 'constituency':
                this.renderConstituency();
                break;
        }
    },

    populateElectionSelect() {
        const select = document.getElementById('election-select');
        if (!select) return;

        const elections = DataLoader.getHistoricalElections();
        elections.forEach(election => {
            const option = document.createElement('option');
            option.value = election;
            option.textContent = election;
            select.appendChild(option);
        });

        select.addEventListener('change', (e) => {
            this.renderHistoricalCharts(e.target.value);
        });
    },

    renderOverview() {
        const stats = DataLoader.getGE2024Stats();
        if (!stats) return;

        // Update stat cards
        document.getElementById('total-constituencies').textContent = stats.totalConstituencies;
        document.getElementById('highest-turnout').textContent = (stats.highestTurnout * 100).toFixed(1) + '%';
        document.getElementById('largest-majority').textContent = stats.largestMajority.toLocaleString();
        
        // Find leading party
        const leadingParty = Object.entries(stats.partySeats)
            .reduce((a, b) => a[1] > b[1] ? a : b)[0];
        const partyNames = {
            Lab: 'Labour',
            Con: 'Conservative',
            LD: 'Lib Dem',
            SNP: 'SNP',
            Green: 'Green',
            RUK: 'Reform UK',
            PC: 'Plaid Cymru'
        };
        document.getElementById('leading-party').textContent = partyNames[leadingParty] || leadingParty;

        // Create charts
        ChartManager.createPartyDistributionChart(stats);
        ChartManager.createCountryVotesChart(stats);
        ChartManager.createTurnoutChart(stats);
    },

    renderHistorical() {
        this.renderHistoricalCharts('all');
        this.renderHistoricalTable();
    },

    renderHistoricalCharts(electionYear) {
        ChartManager.createHistoricalTrendChart();
        ChartManager.createTurnoutTrendChart();
    },

    renderHistoricalTable() {
        const tbody = document.querySelector('#historical-table tbody');
        if (!tbody) return;

        tbody.innerHTML = '';
        const data = DataLoader.getHistoricalByElection('all');
        
        // Show first 50 rows for performance
        data.slice(0, 50).forEach(row => {
            const tr = document.createElement('tr');
            
            // Determine winner based on vote shares
            let winner = 'Unknown';
            let maxShare = 0;
            if (row.con_share && parseFloat(row.con_share) > maxShare) {
                maxShare = parseFloat(row.con_share);
                winner = 'Conservative';
            }
            if (row.lib_share && parseFloat(row.lib_share) > maxShare) {
                maxShare = parseFloat(row.lib_share);
                winner = 'Liberal';
            }
            if (row.lab_share && parseFloat(row.lab_share) > maxShare) {
                maxShare = parseFloat(row.lab_share);
                winner = 'Labour';
            }
            if (row.natSW_share && parseFloat(row.natSW_share) > maxShare) {
                maxShare = parseFloat(row.natSW_share);
                winner = 'Nationalist';
            }

            tr.innerHTML = `
                <td>${row.constituency_name || '-'}</td>
                <td>${row['country/region'] || '-'}</td>
                <td>${row.election || '-'}</td>
                <td>${row.turnout ? (parseFloat(row.turnout) * 100).toFixed(1) + '%' : '-'}</td>
                <td>${winner}</td>
            `;
            tbody.appendChild(tr);
        });
    },

    render2024() {
        const stats = DataLoader.getGE2024Stats();
        if (!stats) return;

        // Update party seats
        document.getElementById('lab-seats').textContent = stats.partySeats.Lab;
        document.getElementById('con-seats').textContent = stats.partySeats.Con;
        document.getElementById('ld-seats').textContent = stats.partySeats.LD;
        document.getElementById('snp-seats').textContent = stats.partySeats.SNP;
        document.getElementById('green-seats').textContent = stats.partySeats.Green;
        document.getElementById('ruk-seats').textContent = stats.partySeats.RUK;
        document.getElementById('pc-seats').textContent = stats.partySeats.PC;
        document.getElementById('other-seats').textContent = stats.partySeats.other;

        // Create votes chart
        ChartManager.createVotesByPartyChart(stats);

        // Populate table
        this.render2024Table(DataLoader.ge2024Data);
    },

    render2024Table(data) {
        const tbody = document.querySelector('#2024-table tbody');
        if (!tbody) return;

        tbody.innerHTML = '';
        
        data.forEach(row => {
            const tr = document.createElement('tr');
            const electorate = parseInt(row.Electorate) || 0;
            const validVotes = parseInt(row['Valid votes']) || 0;
            const turnoutPercent = electorate > 0 ? ((validVotes / electorate) * 100).toFixed(1) : '-';
            
            tr.innerHTML = `
                <td>${row['Constituency name'] || '-'}</td>
                <td>${row['Country name'] || '-'}</td>
                <td>${row['Member first name'] || ''} ${row['Member surname'] || ''}</td>
                <td><span class="party-badge party-${row['First party'] || 'other'}">${row['First party'] || '-'}</span></td>
                <td>${parseInt(row.Majority).toLocaleString() || '-'}</td>
                <td>${turnoutPercent}%</td>
            `;
            tbody.appendChild(tr);
        });
    },

    renderConstituency() {
        this.renderConstituencyDetails();
        ChartManager.createConstituencyVoteChart(DataLoader.ge2024Data);
    },

    renderConstituencyDetails() {
        const container = document.getElementById('constituency-details');
        if (!container) return;

        container.innerHTML = '';
        const data = DataLoader.getGE2024ByCountry('all');
        
        // Show first 20 constituencies
        data.slice(0, 20).forEach(row => {
            const div = document.createElement('div');
            div.className = 'constituency-item';
            
            const electorate = parseInt(row.Electorate) || 0;
            const validVotes = parseInt(row['Valid votes']) || 0;
            const turnoutPercent = electorate > 0 ? ((validVotes / electorate) * 100).toFixed(1) : '-';
            
            div.innerHTML = `
                <h4>${row['Constituency name']}</h4>
                <p><strong>MP:</strong> ${row['Member first name']} ${row['Member surname']}</p>
                <p><strong>Party:</strong> ${row['First party']}</p>
                <p><strong>Country:</strong> ${row['Country name']}</p>
                <p><strong>Turnout:</strong> ${turnoutPercent}%</p>
                <p><strong>Majority:</strong> ${parseInt(row.Majority).toLocaleString()}</p>
            `;
            container.appendChild(div);
        });
    },

    setupEventListeners() {
        // Search functionality
        const searchInput = document.getElementById('search-2024');
        if (searchInput) {
            let debounceTimer;
            searchInput.addEventListener('input', (e) => {
                clearTimeout(debounceTimer);
                debounceTimer = setTimeout(() => {
                    const results = DataLoader.searchConstituencies(e.target.value);
                    this.render2024Table(results);
                }, 300);
            });
        }

        // Country filter for constituency view
        const countryFilter = document.getElementById('map-country');
        if (countryFilter) {
            countryFilter.addEventListener('change', (e) => {
                const data = DataLoader.getGE2024ByCountry(e.target.value);
                this.renderConstituencyDetailsFiltered(data);
                ChartManager.createConstituencyVoteChart(data);
            });
        }

        // Party highlight filter
        const partyFilter = document.getElementById('map-party');
        if (partyFilter) {
            partyFilter.addEventListener('change', (e) => {
                this.highlightParty(e.target.value);
            });
        }
    },

    renderConstituencyDetailsFiltered(data) {
        const container = document.getElementById('constituency-details');
        if (!container) return;

        container.innerHTML = '';
        
        data.slice(0, 20).forEach(row => {
            const div = document.createElement('div');
            div.className = 'constituency-item';
            
            const electorate = parseInt(row.Electorate) || 0;
            const validVotes = parseInt(row['Valid votes']) || 0;
            const turnoutPercent = electorate > 0 ? ((validVotes / electorate) * 100).toFixed(1) : '-';
            
            div.innerHTML = `
                <h4>${row['Constituency name']}</h4>
                <p><strong>MP:</strong> ${row['Member first name']} ${row['Member surname']}</p>
                <p><strong>Party:</strong> ${row['First party']}</p>
                <p><strong>Country:</strong> ${row['Country name']}</p>
                <p><strong>Turnout:</strong> ${turnoutPercent}%</p>
                <p><strong>Majority:</strong> ${parseInt(row.Majority).toLocaleString()}</p>
            `;
            container.appendChild(div);
        });
    },

    highlightParty(party) {
        const items = document.querySelectorAll('.constituency-item');
        items.forEach(item => {
            const partyText = item.querySelector('p:nth-child(3)').textContent;
            if (party === 'none' || partyText.includes(party)) {
                item.style.opacity = '1';
                item.style.borderLeftColor = 'var(--primary-color)';
            } else {
                item.style.opacity = '0.3';
            }
        });
    },

    showError(message) {
        const content = document.querySelector('.content .container');
        if (content) {
            content.innerHTML = `
                <div class="error-message">
                    <h2>Error</h2>
                    <p>${message}</p>
                    <button onclick="location.reload()">Refresh Page</button>
                </div>
            `;
        }
    }
};

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    App.init();
});
