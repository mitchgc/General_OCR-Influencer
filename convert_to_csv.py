#!/usr/bin/env python3
import json
import csv
import pandas as pd

def extract_influencer_summaries(json_file_path):
    """Extract influencer summary data from JSON file and convert to CSV"""
    
    with open(json_file_path, 'r') as f:
        data = json.load(f)
    
    influencer_rows = []
    
    # Access the nested data structure
    for influencer in data['data']['influencer_analyses']:
        username = influencer['username']
        total_posts = influencer['total_posts']
        summary = influencer['influencer_summary']
        
        # Extract content analysis safely
        content_analysis = summary.get('content_analysis', {})
        primary_topics = ', '.join(content_analysis.get('primary_topics', []))
        visual_style = content_analysis.get('visual_style', {})
        aesthetic = visual_style.get('aesthetic', 'N/A')
        color_palette = ', '.join(visual_style.get('color_palette', []))
        photography_style = visual_style.get('photography_style', 'N/A')
        production_quality = visual_style.get('production_quality', 'N/A')
        content_consistency = content_analysis.get('content_consistency', 'N/A')
        posting_themes = ', '.join(content_analysis.get('posting_themes', []))
        
        # Extract AI summaries safely
        ai_summaries = summary.get('ai_summaries', {})
        brief_description = ai_summaries.get('brief_description', 'N/A')
        detailed_description = ai_summaries.get('detailed_description', 'N/A')
        brand_voice = ai_summaries.get('brand_voice', 'N/A')
        unique_value_proposition = ai_summaries.get('unique_value_proposition', 'N/A')
        target_audience = ai_summaries.get('target_audience', 'N/A')
        
        # Extract collaboration potential safely
        collab_potential = ai_summaries.get('collaboration_potential', {})
        best_brand_types = ', '.join(collab_potential.get('best_brand_types', []))
        engagement_style = collab_potential.get('engagement_style', 'N/A')
        
        # Create row for CSV
        row = {
            'username': username,
            'total_posts': total_posts,
            'primary_topics': primary_topics,
            'aesthetic': aesthetic,
            'color_palette': color_palette,
            'photography_style': photography_style,
            'production_quality': production_quality,
            'content_consistency': content_consistency,
            'posting_themes': posting_themes,
            'brief_description': brief_description,
            'detailed_description': detailed_description,
            'brand_voice': brand_voice,
            'unique_value_proposition': unique_value_proposition,
            'target_audience': target_audience,
            'best_brand_types': best_brand_types,
            'engagement_style': engagement_style
        }
        
        influencer_rows.append(row)
    
    return influencer_rows

def save_to_csv(data, output_file):
    """Save influencer data to CSV file"""
    df = pd.DataFrame(data)
    df.to_csv(output_file, index=False)
    print(f"CSV file saved as: {output_file}")
    return df

if __name__ == "__main__":
    # Extract data
    json_file = "/Users/mitchgc/Documents/Coding/General_OCR-Influencer/influencer_analysis.json"
    csv_file = "/Users/mitchgc/Documents/Coding/General_OCR-Influencer/influencer_database.csv"
    
    influencer_data = extract_influencer_summaries(json_file)
    df = save_to_csv(influencer_data, csv_file)
    
    print(f"\nExtracted {len(influencer_data)} influencers")
    print("\nColumn headers:")
    for col in df.columns:
        print(f"- {col}")