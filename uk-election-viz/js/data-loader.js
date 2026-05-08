// Data loading and parsing module
const DataLoader = {
    historicalData: null,
    ge2024Data: null,

    async loadHistoricalData() {
        return new Promise((resolve, reject) => {
            Papa.parse('data/1919-2019election_result.csv', {
                download: true,
                header: true,
                skipEmptyLines: true,
                complete: (results) => {
                    this.historicalData = results.data.filter(row => row.election && row.constituency_name);
                    console.log('Historical data loaded:', this.historicalData.length, 'rows');
                    resolve(this.historicalData);
                },
                error: (error) => {
                    console.error('Error loading historical data:', error);
                    reject(error);
                }
            });
        });
    },

    async loadGE2024Data() {
        return new Promise((resolve, reject) => {
            Papa.parse('data/GE2024.csv', {
                download: true,
                header: true,
                skipEmptyLines: true,
                complete: (results) => {
                    this.ge2024Data = results.data.filter(row => row['Constituency name']);
                    console.log('GE2024 data loaded:', this.ge2024Data.length, 'rows');
                    resolve(this.ge2024Data);
                },
                error: (error) => {
                    console.error('Error loading GE2024 data:', error);
                    reject(error);
                }
            });
        });
    },

    getHistoricalElections() {
        if (!this.historicalData) return [];
        const elections = [...new Set(this.historicalData.map(row => row.election))];
        return elections.sort();
    },

    getHistoricalByElection(electionYear) {
        if (!this.historicalData) return [];
        if (electionYear === 'all') return this.historicalData;
        return this.historicalData.filter(row => row.election === electionYear);
    },

    getPartyVoteShares(electionYear) {
        const data = this.getHistoricalByElection(electionYear);
        const partyShares = {
            con: [],
            lib: [],
            lab: [],
            natSW: [],
            oth: []
        };

        data.forEach(row => {
            if (row.con_share) partyShares.con.push(parseFloat(row.con_share));
            if (row.lib_share) partyShares.lib.push(parseFloat(row.lib_share));
            if (row.lab_share) partyShares.lab.push(parseFloat(row.lab_share));
            if (row.natSW_share) partyShares.natSW.push(parseFloat(row.natSW_share));
            if (row.oth_share) partyShares.oth.push(parseFloat(row.oth_share));
        });

        return {
            con: partyShares.con.length > 0 ? partyShares.con.reduce((a, b) => a + b, 0) / partyShares.con.length : 0,
            lib: partyShares.lib.length > 0 ? partyShares.lib.reduce((a, b) => a + b, 0) / partyShares.lib.length : 0,
            lab: partyShares.lab.length > 0 ? partyShares.lab.reduce((a, b) => a + b, 0) / partyShares.lab.length : 0,
            natSW: partyShares.natSW.length > 0 ? partyShares.natSW.reduce((a, b) => a + b, 0) / partyShares.natSW.length : 0,
            oth: partyShares.oth.length > 0 ? partyShares.oth.reduce((a, b) => a + b, 0) / partyShares.oth.length : 0
        };
    },

    getTurnoutByElection() {
        const elections = this.getHistoricalElections();
        const turnoutData = {};

        elections.forEach(election => {
            const data = this.getHistoricalByElection(election);
            const turnouts = data.filter(row => row.turnout).map(row => parseFloat(row.turnout));
            if (turnouts.length > 0) {
                turnoutData[election] = turnouts.reduce((a, b) => a + b, 0) / turnouts.length;
            }
        });

        return turnoutData;
    },

    getGE2024Stats() {
        if (!this.ge2024Data) return null;

        const stats = {
            totalConstituencies: this.ge2024Data.length,
            highestTurnout: 0,
            largestMajority: 0,
            partySeats: {
                Lab: 0,
                Con: 0,
                LD: 0,
                SNP: 0,
                Green: 0,
                RUK: 0,
                PC: 0,
                other: 0
            },
            partyVotes: {
                Lab: 0,
                Con: 0,
                LD: 0,
                SNP: 0,
                Green: 0,
                RUK: 0,
                PC: 0,
                other: 0
            },
            countryVotes: {
                England: 0,
                Scotland: 0,
                Wales: 0,
                'Northern Ireland': 0
            }
        };

        this.ge2024Data.forEach(row => {
            // Turnout calculation
            const electorate = parseInt(row.Electorate) || 0;
            const validVotes = parseInt(row['Valid votes']) || 0;
            if (electorate > 0) {
                const turnout = validVotes / electorate;
                if (turnout > stats.highestTurnout) {
                    stats.highestTurnout = turnout;
                }
            }

            // Majority
            const majority = parseInt(row.Majority) || 0;
            if (majority > stats.largestMajority) {
                stats.largestMajority = majority;
            }

            // Party seats and votes
            const firstParty = row['First party'];
            if (firstParty) {
                if (stats.partySeats.hasOwnProperty(firstParty)) {
                    stats.partySeats[firstParty]++;
                } else {
                    stats.partySeats.other++;
                }
            }

            // Vote counts by party
            if (row.Lab) stats.partyVotes.Lab += parseInt(row.Lab) || 0;
            if (row.Con) stats.partyVotes.Con += parseInt(row.Con) || 0;
            if (row.LD) stats.partyVotes.LD += parseInt(row.LD) || 0;
            if (row.SNP) stats.partyVotes.SNP += parseInt(row.SNP) || 0;
            if (row.Green) stats.partyVotes.Green += parseInt(row.Green) || 0;
            if (row.RUK) stats.partyVotes.RUK += parseInt(row.RUK) || 0;
            if (row.PC) stats.partyVotes.PC += parseInt(row.PC) || 0;

            // Country votes
            const country = row['Country name'];
            if (country && stats.countryVotes.hasOwnProperty(country)) {
                stats.countryVotes[country] += validVotes;
            }
        });

        return stats;
    },

    getGE2024ByCountry(country) {
        if (!this.ge2024Data) return [];
        if (country === 'all') return this.ge2024Data;
        return this.ge2024Data.filter(row => row['Country name'] === country);
    },

    searchConstituencies(query) {
        if (!this.ge2024Data) return [];
        const lowerQuery = query.toLowerCase();
        return this.ge2024Data.filter(row => 
            row['Constituency name'].toLowerCase().includes(lowerQuery) ||
            row['Member surname'].toLowerCase().includes(lowerQuery)
        );
    }
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = DataLoader;
}
