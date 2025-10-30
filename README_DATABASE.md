# Influencer Database System

This system converts influencer analysis JSON data into a searchable CSV database for campaign matching.

## Files Overview

1. **`influencer_analysis.json`** - Original analysis data from the OCR system
2. **`convert_to_csv.py`** - Script to extract influencer summaries and convert to CSV
3. **`influencer_database.csv`** - Generated CSV database with influencer profiles
4. **`influencer_search.py`** - Search tool for finding influencers for campaigns

## Database Structure

The CSV contains the following fields for each influencer:

- `username` - Instagram username
- `total_posts` - Number of posts analyzed
- `primary_topics` - Main content topics (Fashion, Lifestyle, etc.)
- `aesthetic` - Visual style description
- `color_palette` - Dominant colors used
- `photography_style` - Style of photography
- `production_quality` - Content production level
- `content_consistency` - How consistent their content is
- `posting_themes` - Common posting themes
- `brief_description` - Short influencer summary
- `detailed_description` - Detailed influencer profile
- `brand_voice` - How they communicate with audience
- `unique_value_proposition` - What makes them unique
- `target_audience` - Who follows them
- `best_brand_types` - What brands suit them best
- `engagement_style` - How they engage with brands

## Usage Examples

### Convert JSON to CSV
```bash
python3 convert_to_csv.py
```

### Search by Topics
```bash
# Find fashion influencers
python3 influencer_search.py --topics fashion

# Find lifestyle and beauty influencers
python3 influencer_search.py --topics lifestyle beauty --detailed
```

### Search by Aesthetic Style
```bash
# Find minimalist influencers
python3 influencer_search.py --aesthetic minimalist casual

# Find street style influencers
python3 influencer_search.py --aesthetic street trendy
```

### Search by Brand Types
```bash
# Find influencers good for clothing brands
python3 influencer_search.py --brands clothing accessories

# Find influencers good for beauty brands
python3 influencer_search.py --brands beauty skincare
```

### Search by Post Volume
```bash
# Find active influencers (10+ posts)
python3 influencer_search.py --min-posts 10

# Find micro-influencers (5-15 posts)
python3 influencer_search.py --min-posts 5 --max-posts 15
```

### Combined Search
```bash
# Find fashion influencers with casual aesthetic and 10+ posts
python3 influencer_search.py --topics fashion --aesthetic casual --min-posts 10 --detailed
```

### Campaign Brief Search (AI-Powered)
```bash
# Use natural language to describe your campaign
python3 influencer_search.py --brief "Looking for sustainable fashion influencers who promote eco-conscious clothing brands and have a minimalist aesthetic"

python3 influencer_search.py --brief "Need streetwear influencers for a sneaker campaign targeting young urban audiences"

python3 influencer_search.py --brief "Seeking lifestyle influencers for travel gear with high production quality content"
```

### Search by Colors
```bash
# Find influencers who use specific color palettes
python3 influencer_search.py --colors red white black

# Find influencers with earth tones
python3 influencer_search.py --colors beige brown tan
```

### Search by Production Quality
```bash
# Find professional content creators
python3 influencer_search.py --quality professional

# Find semi-professional creators
python3 influencer_search.py --quality semi-professional
```

## Campaign Matching Workflow

1. **Define Campaign Requirements**
   - Target audience demographics
   - Brand category and values
   - Aesthetic preferences
   - Budget/reach requirements

2. **Use Search Tool**
   - Start with campaign brief search for automatic matching
   - Refine with specific filters if needed
   - Use `--detailed` flag for comprehensive profiles

3. **Evaluate Results**
   - Review influencer profiles
   - Check alignment with brand values
   - Assess audience overlap
   - Consider engagement style fit

4. **Select Candidates**
   - Shortlist best matches
   - Review original content analysis
   - Contact for collaboration

## Advanced Usage

### Programmatic Access
```python
from influencer_search import InfluencerDatabase

# Load database
db = InfluencerDatabase('influencer_database.csv')

# Perform custom searches
fashion_influencers = db.search_by_topics(['fashion', 'style'])
casual_aesthetic = db.search_by_aesthetic(['casual', 'trendy'])

# Get campaign recommendations
recommendations = db.get_campaign_recommendations("sustainable fashion campaign")
print(f"Found {recommendations['total_matches']} matching influencers")
```

### Custom Filters
You can modify `influencer_search.py` to add custom filters:
- Engagement rate thresholds
- Geographic location
- Language preferences
- Follower count ranges
- Content posting frequency

## Expanding the Database

To add more influencers:
1. Run your OCR analysis on new influencer content
2. Add the results to `influencer_analysis.json`
3. Run `python3 convert_to_csv.py` to update the CSV
4. The search tool will automatically include new influencers

## Notes

- The system uses fuzzy text matching for flexible search
- Campaign brief search uses simple keyword extraction (can be enhanced with NLP)
- All searches are case-insensitive
- Results are sorted by relevance
- The `--detailed` flag provides comprehensive influencer profiles for decision-making