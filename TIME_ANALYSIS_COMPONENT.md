Hyrox dashboard implementation
# HYROX Performance Dashboard - Implementation Specification


## Overview


Create an interactive web dashboard for analysing HYROX race performance. The application allows users to input a HYRESULT event URL, visualise their performance against all competitors, and simulate how different time improvements would affect their final ranking.


## Core Functionality


### 1. Data Fetching & Parsing


**Source:** HYRESULT event pages (e.g., `https://www.hyresult.com/result/LR3MS4JI42C6A1`)


**Data Structure to Extract:**
The HYRESULT pages embed distribution data in their Next.js server-side rendering payload. Extract the following JSON distributions from the page source:


```javascript
{
  t_total: [{"t": timeInSeconds, "c": competitorCount, "p": percentile}, ...],
  t_ra: [...],      // Total running distribution
  t_w1: [...],      // SkiErg distribution
  t_w2: [...],      // Sled Push distribution
  t_w3: [...],      // Sled Pull distribution
  t_w4: [...],      // Burpee Broad Jump distribution
  t_w5: [...],      // Row distribution
  t_w6: [...],      // Farmers Carry distribution
  t_w7: [...],      // Sandbag Lunges distribution
  t_w8: [...]       // Wall Balls distribution
}
```


**Key Metadata:**
- Total competitor count
- Roxzone (transition) time for the specific athlete
- Original athlete times for each segment


### 2. User Interface Components


#### URL Input Section
- Text input field for HYRESULT event URL
- "Load Event" button to fetch and parse data
- Loading state indicator whilst fetching
- Error handling for invalid URLs or failed fetches


#### Performance Summary Cards (4 cards)
1. **Current Total Time** - Shows HH:MM:SS, rank, and total competitors
2. **Running Total** - Shows MM:SS total and average pace per km
3. **Workout Total** - Shows MM:SS for all 8 stations combined
4. **Roxzone Total** - Shows transition time (fixed, not adjustable)


#### Interactive Controls Section


**Running Pace Slider:**
- Range: 03:00/km to 07:00/km (180-420 seconds)
- Displays current pace in MM:SS format
- Applies to all 8 running laps equally (8km total)
- Shows distribution chart below slider


**Workout Station Sliders (8 individual controls):**
1. SkiErg (range: 03:00-07:00)
2. Sled Push (range: 01:00-04:00)
3. Sled Pull (range: 02:00-06:00)
4. Burpee Broad Jump (range: 02:00-07:00)
5. Row (range: 03:00-07:00)
6. Farmers Carry (range: 01:00-04:00)
7. Sandbag Lunges (range: 02:00-08:00)
8. Wall Balls (range: 02:00-07:00)


Each slider includes:
- Current time display in MM:SS
- Distribution chart showing all competitors
- Yellow "YOU" marker indicating current position in distribution


**Reset Button:**
- Resets all sliders to original athlete times


#### Results Comparison Cards (2 cards)


**Original Performance Card:**
- Total time
- Rank and percentile
- Visual percentile bar (gradient: green → yellow → red)
- Slightly dimmed to indicate reference data


**Adjusted Performance Card:**
- Calculated total time based on slider adjustments
- Estimated rank and percentile
- Visual percentile bar
- Rank change indicator:
  - Green border + "↑ X places better" for improvements
  - Red border + "↓ X places worse" for declines
  - Neutral for no change


### 3. Distribution Charts


**Visual Specification:**
- SVG-based area charts (80px height)
- X-axis: Time range from min to max in distribution
- Y-axis: Competitor count (creates bell curve)
- Fill: Semi-transparent yellow (`rgba(234, 179, 8, 0.3)`)
- Stroke: Solid yellow (`rgba(234, 179, 8, 0.6)`)
- Background: Dark subtle (`rgba(255, 255, 255, 0.02)`)


**"YOU" Position Marker:**
- Vertical yellow line (2px width) overlaid on chart
- Positioned at X-coordinate corresponding to current time
- Label: "YOU" displayed at bottom of line
- Updates in real-time as slider moves


### 4. Ranking Calculation Algorithm


**Formula:**
```javascript
totalTime = (runningPace * 8) + sumOfWorkoutTimes + roxzoneTime
```


**Percentile Calculation:**
Use linear interpolation between distribution data points:
```javascript
function calculatePercentile(time, distribution) {
  // Find bracketing time buckets
  for (i = 0; i < distribution.length - 1; i++) {
    if (time >= dist[i].t && time < dist[i+1].t) {
      ratio = (time - dist[i].t) / (dist[i+1].t - dist[i].t)
      return dist[i].p + ratio * (dist[i+1].p - dist[i].p)
    }
  }
  // Handle edge cases for times outside data range
}
```


**Rank Estimation:**
```javascript
estimatedRank = Math.round(percentile * totalCompetitors)
```


### 5. Real-time Updates


All calculations and visualisations update immediately when any slider moves:
1. Update displayed time values (MM:SS format)
2. Recalculate total time
3. Calculate new percentile and rank
4. Update rank change indicator
5. Redraw all distribution charts
6. Reposition "YOU" markers


## Technical Implementation Requirements


### Backend Service (Required for Production)


**CORS Proxy Endpoint:**
```
GET /api/fetch-event?url={HYRESULT_URL}
```


**Response:**
```json
{
  "distributions": { ... },
  "totalCompetitors": 3928,
  "athleteData": {
    "name": "Tom Dickson & Thomas Swann",
    "totalTime": 4910,
    "runningTotal": 2259,
    "workoutTotal": 1932,
    "roxzoneTime": 719,
    "rank": 3194,
    "workoutTimes": {
      "w1": 287, "w2": 105, "w3": 233, "w4": 296,
      "w5": 299, "w6": 107, "w7": 315, "w8": 290
    }
  }
}
```


**Data Extraction Logic:**
1. Fetch HTML from HYRESULT URL
2. Parse embedded Next.js data payload (usually in `<script id="__NEXT_DATA__">`)
3. Extract distribution arrays and athlete-specific data
4. Return structured JSON


### Frontend Framework


**Recommended Stack:**
- React/Next.js for component structure
- Chart library: Either custom SVG (lightweight) or Recharts/D3.js
- State management: React hooks (useState for slider values)
- Styling: Tailwind CSS or styled-components


**Key Components:**
```
<EventLoader />              // URL input and data fetching
<PerformanceSummary />       // 4 summary cards
<ControlPanel />             // Sliders and adjustments
  <RunningPaceControl />
  <WorkoutStationGrid />
    <WorkoutControl />       // Individual station slider
      <DistributionChart />  // SVG bell curve
<ResultsComparison />        // Original vs Adjusted cards
```


### Responsive Design


**Breakpoints:**
- Mobile (< 640px): Stack all cards and controls vertically
- Tablet (640-1024px): 2-column grid for cards
- Desktop (> 1024px): Multi-column layout, max-width 1400px


### Performance Optimisations


1. **Debounce slider inputs** - Wait 50ms after last movement before recalculating
2. **Memoize distribution calculations** - Cache percentile lookups
3. **Lazy load charts** - Only render visible charts
4. **Virtual scrolling** - For long lists of workout stations on mobile


## Data Format Examples


### Distribution Data Point
```javascript
{
  t: 4920,    // Time in seconds
  c: 2350,    // Number of competitors at this time
  p: 0.73     // Percentile (0.0 to 1.0)
}
```


### Time Formatting
- Input: 282 seconds
- Output: "04:42"
- Formula: `${Math.floor(s/60).padStart(2,'0')}:${(s%60).padStart(2,'0')}`


### Total Time Formatting
- Input: 4910 seconds
- Output: "1:21:50"
- Formula: `${h}:${m.padStart(2,'0')}:${s.padStart(2,'0')}`


## Colour Scheme


**Background:** Dark gradient (`#1a1a2e` → `#16213e`)
**Primary accent:** Yellow (`#eab308`)
**Text:** Light grey (`#e0e0e0`)
**Secondary text:** Mid grey (`#9ca3af`)
**Success:** Green (`#10b981`)
**Error:** Red (`#ef4444`)
**Info:** Blue (`#6366f1`)
**Cyan:** Teal (`#06b6d4`)


**Cards:** Semi-transparent white (`rgba(255, 255, 255, 0.05)`)
**Borders:** Subtle white (`rgba(255, 255, 255, 0.1)`)


## Edge Cases to Handle


1. **Invalid URL** - Show error message, keep previous data
2. **Fetch timeout** - Show loading timeout error after 30s
3. **Missing distribution data** - Show warning, use estimated percentiles
4. **Time outside distribution range** - Extrapolate using first/last data points
5. **No athlete data in URL** - Prompt user to enter times manually
6. **Multiple athletes in results** - Provide dropdown to select which athlete


## Future Enhancements


1. **Individual lap adjustments** - Adjust each running lap separately instead of average
2. **Goal setting mode** - Set target rank, calculate required times
3. **Historical comparison** - Load multiple events, compare performance trends
4. **Training recommendations** - Suggest which stations to focus on for maximum rank improvement
5. **Export results** - Download adjusted performance as PDF or share via URL
6. **Percentile insights** - Show which events are strongest/weakest relative to field
7. **Save scenarios** - Store multiple "what-if" scenarios for comparison


## Testing Requirements


### Unit Tests
- Time formatting functions
- Percentile calculation with edge cases
- Rank estimation accuracy
- Distribution chart coordinate calculations


### Integration Tests
- Data fetching and parsing from sample HYRESULT HTML
- Slider value changes trigger correct recalculations
- Chart rendering with various distribution shapes


### End-to-End Tests
- Full user flow: URL input → data load → adjustments → results
- Mobile responsiveness
- Error handling for network failures


## Deployment Considerations


**Environment Variables:**
- `API_BASE_URL` - Backend API endpoint
- `CORS_PROXY_URL` - If using external CORS proxy
- `CACHE_TTL` - How long to cache fetched event data (e.g., 1 hour)


**Performance Targets:**
- Initial page load: < 2s
- Data fetch: < 3s
- Slider response: < 16ms (60fps)
- Chart render: < 100ms


## Example Implementation Flow


1. User pastes HYRESULT URL: `https://www.hyresult.com/result/LR3MS4JI42C6A1`
2. Frontend sends GET to `/api/fetch-event?url=...`
3. Backend fetches HTML, extracts distributions and athlete data
4. Frontend receives data, populates sliders with original times
5. All distribution charts render showing competitor distributions
6. User adjusts "SkiErg" slider from 04:47 → 04:00
7. System recalculates: new workout total, new overall time
8. Percentile calculation: 4863s → 73.2% → rank #2,872
9. Rank change: 3,194 → 2,872 = "↑ 322 places better"
10. Chart updates: "YOU" marker moves left on SkiErg distribution
11. Adjusted card shows green border and improvement message
