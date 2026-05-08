# UK General Elections Visualization (21st Century)

A comprehensive interactive web application for visualizing UK general election data from the 21st century, including historical trends and detailed 2024 election results.

## Features

### 📊 Overview Dashboard
- Key statistics at a glance (total constituencies, turnout, majority, leading party)
- Party distribution chart (seats won)
- Votes by country visualization
- Turnout distribution analysis

### 📈 Historical Trends
- Party vote share trends over time
- Turnout trends across elections
- Filterable by election year
- Detailed historical results table

### 🗳️ 2024 Election Results
- Complete seat count by party
- Vote totals by party
- Searchable constituency results table
- MP information and majority details

### 🗺️ Constituency Explorer
- Filter by country (England, Scotland, Wales, Northern Ireland)
- Highlight specific parties
- Detailed constituency cards with:
  - MP name and party
  - Turnout percentage
  - Majority size
  - Vote breakdown charts

## Project Structure

```
uk-election-viz/
├── index.html          # Main HTML file
├── css/
│   └── style.css       # Stylesheet with responsive design
├── js/
│   ├── data-loader.js  # CSV data loading and parsing
│   ├── charts.js       # Chart.js visualization functions
│   └── app.js          # Main application logic
└── data/
    ├── 1919-2019election_result.csv  # Historical election data
    └── GE2024.csv                    # 2024 general election data
```

## Technologies Used

- **HTML5** - Semantic markup
- **CSS3** - Modern styling with CSS variables and flexbox/grid
- **JavaScript (ES6+)** - Vanilla JS application logic
- **Chart.js** - Interactive charts and graphs
- **PapaParse** - CSV parsing library

## How to Run

### Option 1: Local Server (Recommended)

```bash
# Navigate to project directory
cd uk-election-viz

# Start a local HTTP server
python3 -m http.server 8080

# Open in browser
# Visit: http://localhost:8080
```

### Option 2: Direct File Access

Some browsers may block local file access due to CORS policies. If using this method, ensure your browser allows local file access or use a browser extension to bypass CORS.

## Data Format

### Historical Data (1919-2019election_result.csv)
- `constituency_id` - Unique identifier
- `constituency_name` - Name of constituency
- `country/region` - Country or region
- `electorate` - Total eligible voters
- `con_votes`, `con_share` - Conservative votes and share
- `lib_votes`, `lib_share` - Liberal votes and share
- `lab_votes`, `lab_share` - Labour votes and share
- `natSW_votes`, `natSW_share` - Nationalist votes and share
- `oth_votes`, `oth_share` - Other votes and share
- `total_votes` - Total votes cast
- `turnout` - Turnout percentage (0-1)
- `election` - Election year

### 2024 Election Data (GE2024.csv)
- `ONS ID` - Official constituency code
- `Constituency name` - Name of constituency
- `Country name` - Country (England, Scotland, Wales, NI)
- `Member first name`, `Member surname` - Elected MP
- `First party` - Winning party
- `Electorate` - Total eligible voters
- `Valid votes` - Total valid votes
- `Majority` - Winning margin
- `Con`, `Lab`, `LD`, `RUK`, `Green`, `SNP`, `PC` - Vote counts by party

## Customization

### Adding More Data
Simply append rows to the CSV files in the `data/` directory following the existing format.

### Styling
Edit `css/style.css` to customize colors, fonts, and layout. CSS variables are defined at the top for easy theming.

### Party Colors
Update the color mappings in both `style.css` and `charts.js`:
- Labour: Red (#dc2626)
- Conservative: Blue (#0047ab)
- Liberal Democrats: Orange (#f97316)
- SNP: Yellow (#fbbf24)
- Green: Green (#16a34a)
- Reform UK: Purple (#9333ea)
- Plaid Cymru: Teal (#059669)

## Browser Support

- Chrome (recommended)
- Firefox
- Safari
- Edge

Modern browsers with ES6 support required.

## License

This project is open source and available for educational purposes.

## Credits

Data sourced from UK electoral records and official election results.
