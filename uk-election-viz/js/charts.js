// Chart creation and management module
const ChartManager = {
    charts: {},

    createPartyDistributionChart(data) {
        const ctx = document.getElementById('partyDistributionChart');
        if (!ctx) return;

        if (this.charts.partyDistribution) {
            this.charts.partyDistribution.destroy();
        }

        const partyLabels = {
            Lab: 'Labour',
            Con: 'Conservative',
            LD: 'Liberal Democrats',
            SNP: 'SNP',
            Green: 'Green',
            RUK: 'Reform UK',
            PC: 'Plaid Cymru',
            other: 'Others'
        };

        const partyColors = {
            Lab: '#dc2626',
            Con: '#0047ab',
            LD: '#f97316',
            SNP: '#fbbf24',
            Green: '#16a34a',
            RUK: '#9333ea',
            PC: '#059669',
            other: '#6b7280'
        };

        const labels = Object.keys(data.partySeats).map(key => partyLabels[key]);
        const values = Object.values(data.partySeats);
        const colors = Object.keys(data.partySeats).map(key => partyColors[key]);

        this.charts.partyDistribution = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: labels,
                datasets: [{
                    data: values,
                    backgroundColor: colors,
                    borderWidth: 2,
                    borderColor: '#ffffff'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            padding: 15,
                            font: {
                                size: 12
                            }
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                const label = context.label || '';
                                const value = context.parsed || 0;
                                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                const percentage = ((value / total) * 100).toFixed(1);
                                return `${label}: ${value} seats (${percentage}%)`;
                            }
                        }
                    }
                }
            }
        });
    },

    createCountryVotesChart(data) {
        const ctx = document.getElementById('countryVotesChart');
        if (!ctx) return;

        if (this.charts.countryVotes) {
            this.charts.countryVotes.destroy();
        }

        const labels = Object.keys(data.countryVotes);
        const values = Object.values(data.countryVotes);

        this.charts.countryVotes = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Total Valid Votes',
                    data: values,
                    backgroundColor: [
                        '#0047ab',
                        '#fbbf24',
                        '#dc2626',
                        '#16a34a'
                    ],
                    borderWidth: 2,
                    borderColor: '#ffffff'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                const value = context.parsed.y.toLocaleString();
                                return `Votes: ${value}`;
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: function(value) {
                                return value.toLocaleString();
                            }
                        }
                    }
                }
            }
        });
    },

    createTurnoutChart(data) {
        const ctx = document.getElementById('turnoutChart');
        if (!ctx) return;

        if (this.charts.turnout) {
            this.charts.turnout.destroy();
        }

        // Create turnout distribution buckets
        const buckets = {
            '50-55%': 0,
            '55-60%': 0,
            '60-65%': 0,
            '65-70%': 0,
            '70-75%': 0,
            '75-80%': 0
        };

        if (DataLoader.ge2024Data) {
            DataLoader.ge2024Data.forEach(row => {
                const electorate = parseInt(row.Electorate) || 0;
                const validVotes = parseInt(row['Valid votes']) || 0;
                if (electorate > 0) {
                    const turnout = (validVotes / electorate) * 100;
                    if (turnout >= 50 && turnout < 55) buckets['50-55%']++;
                    else if (turnout >= 55 && turnout < 60) buckets['55-60%']++;
                    else if (turnout >= 60 && turnout < 65) buckets['60-65%']++;
                    else if (turnout >= 65 && turnout < 70) buckets['65-70%']++;
                    else if (turnout >= 70 && turnout < 75) buckets['70-75%']++;
                    else if (turnout >= 75 && turnout < 80) buckets['75-80%']++;
                }
            });
        }

        this.charts.turnout = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: Object.keys(buckets),
                datasets: [{
                    label: 'Number of Constituencies',
                    data: Object.values(buckets),
                    backgroundColor: '#2c5282',
                    borderWidth: 2,
                    borderColor: '#ffffff',
                    borderRadius: 5
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            stepSize: 1
                        }
                    }
                }
            }
        });
    },

    createHistoricalTrendChart() {
        const ctx = document.getElementById('historicalTrendChart');
        if (!ctx) return;

        if (this.charts.historicalTrend) {
            this.charts.historicalTrend.destroy();
        }

        const elections = DataLoader.getHistoricalElections();
        const datasets = [];

        const partyConfig = [
            { key: 'con', label: 'Conservative', color: '#0047ab' },
            { key: 'lab', label: 'Labour', color: '#dc2626' },
            { key: 'lib', label: 'Liberal', color: '#f97316' },
            { key: 'natSW', label: 'Nationalist', color: '#16a34a' },
            { key: 'oth', label: 'Others', color: '#6b7280' }
        ];

        partyConfig.forEach(config => {
            const data = elections.map(election => {
                const shares = DataLoader.getPartyVoteShares(election);
                return shares[config.key] * 100;
            });

            datasets.push({
                label: config.label,
                data: data,
                borderColor: config.color,
                backgroundColor: config.color,
                tension: 0.4,
                fill: false
            });
        });

        this.charts.historicalTrend = new Chart(ctx, {
            type: 'line',
            data: {
                labels: elections,
                datasets: datasets
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        position: 'top',
                        labels: {
                            padding: 15,
                            font: {
                                size: 12
                            }
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return `${context.dataset.label}: ${context.parsed.y.toFixed(1)}%`;
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 100,
                        ticks: {
                            callback: function(value) {
                                return value + '%';
                            }
                        }
                    }
                }
            }
        });
    },

    createTurnoutTrendChart() {
        const ctx = document.getElementById('turnoutTrendChart');
        if (!ctx) return;

        if (this.charts.turnoutTrend) {
            this.charts.turnoutTrend.destroy();
        }

        const turnoutData = DataLoader.getTurnoutByElection();
        const labels = Object.keys(turnoutData);
        const data = Object.values(turnoutData).map(v => v * 100);

        this.charts.turnoutTrend = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Average Turnout (%)',
                    data: data,
                    borderColor: '#2c5282',
                    backgroundColor: '#2c5282',
                    tension: 0.4,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return `Turnout: ${context.parsed.y.toFixed(1)}%`;
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: false,
                        min: 40,
                        max: 100,
                        ticks: {
                            callback: function(value) {
                                return value + '%';
                            }
                        }
                    }
                }
            }
        });
    },

    createVotesByPartyChart(data) {
        const ctx = document.getElementById('votesByPartyChart');
        if (!ctx) return;

        if (this.charts.votesByParty) {
            this.charts.votesByParty.destroy();
        }

        const partyLabels = {
            Lab: 'Labour',
            Con: 'Conservative',
            LD: 'Liberal Democrats',
            SNP: 'SNP',
            Green: 'Green',
            RUK: 'Reform UK',
            PC: 'Plaid Cymru'
        };

        const partyColors = {
            Lab: '#dc2626',
            Con: '#0047ab',
            LD: '#f97316',
            SNP: '#fbbf24',
            Green: '#16a34a',
            RUK: '#9333ea',
            PC: '#059669'
        };

        const labels = Object.keys(data.partyVotes).map(key => partyLabels[key]);
        const values = Object.values(data.partyVotes);
        const colors = Object.keys(data.partyVotes).map(key => partyColors[key]);

        this.charts.votesByParty = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Total Votes',
                    data: values,
                    backgroundColor: colors,
                    borderWidth: 2,
                    borderColor: '#ffffff',
                    borderRadius: 5
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                const value = context.parsed.y.toLocaleString();
                                return `Votes: ${value}`;
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: function(value) {
                                return (value / 1000000).toFixed(1) + 'M';
                            }
                        }
                    }
                }
            }
        });
    },

    createConstituencyVoteChart(constituencies) {
        const ctx = document.getElementById('constituencyVoteChart');
        if (!ctx) return;

        if (this.charts.constituencyVote) {
            this.charts.constituencyVote.destroy();
        }

        if (!constituencies || constituencies.length === 0) return;

        // Show first 20 constituencies
        const displayData = constituencies.slice(0, 20);
        const labels = displayData.map(row => row['Constituency name'].substring(0, 20));
        
        const labData = displayData.map(row => parseInt(row.Lab) || 0);
        const conData = displayData.map(row => parseInt(row.Con) || 0);
        const ldData = displayData.map(row => parseInt(row.LD) || 0);

        this.charts.constituencyVote = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [
                    {
                        label: 'Labour',
                        data: labData,
                        backgroundColor: '#dc2626'
                    },
                    {
                        label: 'Conservative',
                        data: conData,
                        backgroundColor: '#0047ab'
                    },
                    {
                        label: 'Liberal Democrats',
                        data: ldData,
                        backgroundColor: '#f97316'
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        position: 'top'
                    }
                },
                scales: {
                    x: {
                        stacked: false
                    },
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    },

    destroyAllCharts() {
        Object.values(this.charts).forEach(chart => {
            if (chart) chart.destroy();
        });
        this.charts = {};
    }
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ChartManager;
}
