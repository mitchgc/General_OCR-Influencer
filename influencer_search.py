#!/usr/bin/env python3
import pandas as pd
import re
from typing import List, Dict
import argparse

class InfluencerDatabase:
    def __init__(self, csv_file_path: str):
        """Initialize the influencer database from CSV file"""
        self.df = pd.read_csv(csv_file_path)
        self.df = self.df.fillna('')  # Replace NaN with empty strings
        
    def search_by_topics(self, topics: List[str], exact_match=False) -> pd.DataFrame:
        """Search influencers by primary topics"""
        if not topics:
            return self.df
            
        mask = pd.Series([False] * len(self.df))
        for topic in topics:
            if exact_match:
                topic_mask = self.df['primary_topics'].str.contains(f'\\b{re.escape(topic)}\\b', case=False, na=False)
            else:
                topic_mask = self.df['primary_topics'].str.contains(topic, case=False, na=False)
            mask |= topic_mask
        
        return self.df[mask]
    
    def search_by_aesthetic(self, aesthetic_terms: List[str]) -> pd.DataFrame:
        """Search influencers by aesthetic style"""
        if not aesthetic_terms:
            return self.df
            
        mask = pd.Series([False] * len(self.df))
        for term in aesthetic_terms:
            aesthetic_mask = self.df['aesthetic'].str.contains(term, case=False, na=False)
            mask |= aesthetic_mask
        
        return self.df[mask]
    
    def search_by_brand_types(self, brand_types: List[str]) -> pd.DataFrame:
        """Search influencers by suitable brand types"""
        if not brand_types:
            return self.df
            
        mask = pd.Series([False] * len(self.df))
        for brand_type in brand_types:
            brand_mask = self.df['best_brand_types'].str.contains(brand_type, case=False, na=False)
            mask |= brand_mask
        
        return self.df[mask]
    
    def search_by_production_quality(self, quality_level: str) -> pd.DataFrame:
        """Search influencers by production quality"""
        return self.df[self.df['production_quality'].str.contains(quality_level, case=False, na=False)]
    
    def search_by_target_audience(self, audience_terms: List[str]) -> pd.DataFrame:
        """Search influencers by target audience"""
        if not audience_terms:
            return self.df
            
        mask = pd.Series([False] * len(self.df))
        for term in audience_terms:
            audience_mask = self.df['target_audience'].str.contains(term, case=False, na=False)
            mask |= audience_mask
        
        return self.df[mask]
    
    def search_by_color_palette(self, colors: List[str]) -> pd.DataFrame:
        """Search influencers by color palette"""
        if not colors:
            return self.df
            
        mask = pd.Series([False] * len(self.df))
        for color in colors:
            color_mask = self.df['color_palette'].str.contains(color, case=False, na=False)
            mask |= color_mask
        
        return self.df[mask]
    
    def comprehensive_search(self, 
                           topics: List[str] = None,
                           aesthetic_terms: List[str] = None,
                           brand_types: List[str] = None,
                           production_quality: str = None,
                           audience_terms: List[str] = None,
                           colors: List[str] = None,
                           min_posts: int = None,
                           max_posts: int = None) -> pd.DataFrame:
        """Perform comprehensive search with multiple filters"""
        
        result = self.df.copy()
        
        if topics:
            result = result[result.index.isin(self.search_by_topics(topics).index)]
        
        if aesthetic_terms:
            result = result[result.index.isin(self.search_by_aesthetic(aesthetic_terms).index)]
        
        if brand_types:
            result = result[result.index.isin(self.search_by_brand_types(brand_types).index)]
        
        if production_quality:
            result = result[result.index.isin(self.search_by_production_quality(production_quality).index)]
        
        if audience_terms:
            result = result[result.index.isin(self.search_by_target_audience(audience_terms).index)]
        
        if colors:
            result = result[result.index.isin(self.search_by_color_palette(colors).index)]
        
        if min_posts is not None:
            result = result[result['total_posts'] >= min_posts]
        
        if max_posts is not None:
            result = result[result['total_posts'] <= max_posts]
        
        return result
    
    def get_campaign_recommendations(self, campaign_brief: str) -> Dict:
        """Get influencer recommendations based on campaign brief"""
        
        # Simple keyword extraction (could be enhanced with NLP)
        brief_lower = campaign_brief.lower()
        
        # Extract potential topics
        topics = []
        if 'fashion' in brief_lower or 'style' in brief_lower or 'outfit' in brief_lower:
            topics.append('fashion')
        if 'lifestyle' in brief_lower:
            topics.append('lifestyle')
        if 'beauty' in brief_lower:
            topics.append('beauty')
        if 'travel' in brief_lower:
            topics.append('travel')
        
        # Extract aesthetic terms
        aesthetic_terms = []
        if 'minimalist' in brief_lower or 'minimal' in brief_lower:
            aesthetic_terms.append('minimalist')
        if 'casual' in brief_lower:
            aesthetic_terms.append('casual')
        if 'trendy' in brief_lower:
            aesthetic_terms.append('trendy')
        if 'street' in brief_lower:
            aesthetic_terms.append('street')
        
        # Extract brand types
        brand_types = []
        if 'clothing' in brief_lower or 'apparel' in brief_lower:
            brand_types.append('clothing')
        if 'accessories' in brief_lower:
            brand_types.append('accessories')
        if 'beauty' in brief_lower:
            brand_types.append('beauty')
        
        # Extract production quality preference
        production_quality = None
        if 'professional' in brief_lower:
            production_quality = 'professional'
        elif 'high quality' in brief_lower:
            production_quality = 'professional'
        
        # Perform search
        results = self.comprehensive_search(
            topics=topics if topics else None,
            aesthetic_terms=aesthetic_terms if aesthetic_terms else None,
            brand_types=brand_types if brand_types else None,
            production_quality=production_quality
        )
        
        return {
            'extracted_criteria': {
                'topics': topics,
                'aesthetic_terms': aesthetic_terms,
                'brand_types': brand_types,
                'production_quality': production_quality
            },
            'matching_influencers': results,
            'total_matches': len(results)
        }
    
    def display_results(self, results: pd.DataFrame, detailed: bool = False):
        """Display search results in a readable format"""
        if results.empty:
            print("No influencers found matching the criteria.")
            return
        
        print(f"Found {len(results)} matching influencer(s):\\n")
        
        for idx, row in results.iterrows():
            print(f"📍 **{row['username']}** ({row['total_posts']} posts)")
            print(f"   Topics: {row['primary_topics']}")
            print(f"   Aesthetic: {row['aesthetic'][:100]}...")
            print(f"   Best for: {row['best_brand_types']}")
            
            if detailed:
                print(f"   Brief: {row['brief_description']}")
                print(f"   Target Audience: {row['target_audience']}")
                print(f"   Brand Voice: {row['brand_voice'][:100]}...")
                print(f"   Colors: {row['color_palette']}")
                print(f"   Production Quality: {row['production_quality']}")
            
            print("   " + "-"*50)

def main():
    parser = argparse.ArgumentParser(description='Search influencer database for campaign matching')
    parser.add_argument('--csv', default='influencer_database.csv', help='Path to CSV database file')
    parser.add_argument('--topics', nargs='*', help='Search by topics (e.g., fashion lifestyle)')
    parser.add_argument('--aesthetic', nargs='*', help='Search by aesthetic terms')
    parser.add_argument('--brands', nargs='*', help='Search by brand types')
    parser.add_argument('--quality', help='Production quality level')
    parser.add_argument('--audience', nargs='*', help='Target audience terms')
    parser.add_argument('--colors', nargs='*', help='Color palette')
    parser.add_argument('--min-posts', type=int, help='Minimum number of posts')
    parser.add_argument('--max-posts', type=int, help='Maximum number of posts')
    parser.add_argument('--brief', help='Campaign brief for automatic matching')
    parser.add_argument('--detailed', action='store_true', help='Show detailed results')
    
    args = parser.parse_args()
    
    try:
        db = InfluencerDatabase(args.csv)
        
        if args.brief:
            # Use campaign brief for automatic matching
            recommendations = db.get_campaign_recommendations(args.brief)
            print(f"Campaign Brief: {args.brief}\\n")
            print("Extracted Criteria:")
            for key, value in recommendations['extracted_criteria'].items():
                if value:
                    print(f"  {key}: {value}")
            print()
            db.display_results(recommendations['matching_influencers'], args.detailed)
        else:
            # Use manual search criteria
            results = db.comprehensive_search(
                topics=args.topics,
                aesthetic_terms=args.aesthetic,
                brand_types=args.brands,
                production_quality=args.quality,
                audience_terms=args.audience,
                colors=args.colors,
                min_posts=args.min_posts,
                max_posts=args.max_posts
            )
            db.display_results(results, args.detailed)
            
    except FileNotFoundError:
        print(f"Error: CSV file '{args.csv}' not found.")
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    main()