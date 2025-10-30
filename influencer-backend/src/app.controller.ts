import { 
  Controller, 
  Get, 
  Post, 
  UseInterceptors, 
  UploadedFiles, 
  Body, 
  HttpException, 
  HttpStatus,
  Query
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { AppService } from './app.service';
import Together from 'together-ai';
import * as fs from 'fs';
import * as path from 'path';
import csv from 'csv-parser';
import axios from 'axios';

@Controller()
export class AppController {
  private together: Together;
  private readonly model = 'google/gemma-3n-E4B-it';

  constructor(private readonly appService: AppService) {
    if (!process.env.TOGETHER_API_KEY) {
      throw new Error('TOGETHER_API_KEY environment variable is required');
    }
    
    this.together = new Together({
      apiKey: process.env.TOGETHER_API_KEY
    });
  }

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @Get('api/health')
  async healthCheck() {
    try {
      // Test Together AI connection with a simple text completion using Gemma
      const testResponse = await this.together.chat.completions.create({
        messages: [{ role: "user", content: "Hello" }],
        model: this.model,
        max_tokens: 5
      });
      
      return {
        status: 'ok',
        timestamp: new Date().toISOString(),
        service: 'Influencer Analysis API',
        together_ai: {
          connected: true,
          model: this.model,
          test_response: testResponse.choices[0]?.message?.content || 'OK'
        }
      };
    } catch (error) {
      return {
        status: 'error',
        timestamp: new Date().toISOString(),
        error: error.message,
        together_ai: {
          connected: false,
          model: this.model
        }
      };
    }
  }

  @Post('api/analyze-influencer')
  @UseInterceptors(FilesInterceptor('images', 10))
  async analyzeInfluencer(
    @UploadedFiles() files: Array<Express.Multer.File>,
    @Body() body: any,
  ) {
    console.log('=== INFLUENCER ANALYSIS ENDPOINT HIT ===');
    console.log('Files:', files ? files.length : 0);
    console.log('Body:', body);

    if (!files || files.length === 0) {
      throw new HttpException('At least one image file is required', HttpStatus.BAD_REQUEST);
    }

    try {
      let captions = [];
      if (body.captions) {
        captions = typeof body.captions === 'string' 
          ? JSON.parse(body.captions) 
          : body.captions;
      }

      const results: any[] = [];
      
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const caption = captions[i] || '';
        const base64Image = file.buffer.toString('base64');
        
        const prompt = `
Analyze this influencer content image and provide detailed insights in JSON format:

{
  "visual_elements": {
    "aesthetic_style": "description of visual style",
    "lighting": "natural/artificial/mixed",
    "composition": "description of photo composition",
  },
  "content_themes": {
    "primary_topics": ["topic1", "topic2"],
    "secondary_topics": ["topic1", "topic2"],
    "lifestyle_indicators": ["indicator1", "indicator2"]
  },
  "production_quality": {
    "photography_level": "amateur/semi-professional/professional",
    "editing_style": "minimal/moderate/heavy"
  },
  "brand_elements": {
    "visible_brands": ["brand1", "brand2"],
    "product_categories": ["category1", "category2"],
    "promotional_content": true
  }
}

${caption ? `Caption: ${caption}` : ''}

Focus on details that would help understand the influencer's brand, aesthetic, and content style.`;

        console.log(`Analyzing image ${i + 1}/${files.length}...`);
        
        const response = await this.together.chat.completions.create({
          model: this.model,
          messages: [
            {
              role: "user", 
              content: [
                { type: "text", text: prompt },
                { 
                  type: "image_url", 
                  image_url: { url: `data:image/jpeg;base64,${base64Image}` } 
                }
              ]
            }
          ],
          temperature: 0.3,
          top_p: 0.9,
          max_tokens: 2000
        });

        results.push({
          imageIndex: i,
          caption: caption,
          analysis: this.parseAnalysis(response.choices[0]?.message?.content || '')
        });
      }

      // Generate aggregate analysis
      const aggregatePrompt = `
Based on multiple image analyses from an influencer's content, provide a comprehensive summary:

${results.map((r, i) => `Image ${i + 1}: ${JSON.stringify(r.analysis)}`).join('\n\n')}

Provide response in this JSON structure:
{
  "content_analysis": {
    "primary_topics": ["sustainable fashion", "minimalist wardrobe", "thrift shopping"],
    "visual_style": {
      "aesthetic": "bright minimalist",
      "color_palette": ["beige", "white", "sage green", "terracotta"],
      "photography_style": "natural lighting, clean backgrounds",
      "production_quality": "semi-professional"
    }
  },
  "ai_summaries": {
    "brief_description": "One sentence description of the influencer's focus and style",
    "detailed_description": "2-3 sentence detailed description of the influencer's brand, audience, and content approach",
    "brand_voice": "Description of the influencer's communication style and tone",
    "unique_value_proposition": "What makes this influencer unique and appealing to their audience"
  }
}`;

      console.log('Generating aggregate analysis...');
      
      const aggregateResponse = await this.together.chat.completions.create({
        model: this.model,
        messages: [{ role: "user", content: aggregatePrompt }],
        temperature: 0.2,
        top_p: 0.8,
        max_tokens: 2000
      });

      const finalAnalysis = this.parseAnalysis(aggregateResponse.choices[0]?.message?.content || '');

      return {
        success: true,
        data: {
          individual_analyses: results,
          ...finalAnalysis,
          total_images_analyzed: files.length,
          timestamp: new Date().toISOString()
        },
        message: `Successfully analyzed ${files.length} images`
      };

    } catch (error) {
      console.error('Analysis error:', error);
      throw new HttpException(
        `Analysis failed: ${error.message}`, 
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  @Post('api/analyze-csv')
  async analyzeCsvInfluencers(@Query('limit') limit?: string) {
    const limitNum = limit ? parseInt(limit, 10) : undefined;
    console.log('=== CSV ANALYSIS ENDPOINT HIT ===');
    console.log('Processing CSV file with limit:', limitNum);

    try {
      const csvPath = path.join(process.cwd(), '../contentExamples/sheet2/withfullurls.csv');
      const csvData = await this.readCsvFile(csvPath);
      
      // Group posts by influencer (username)
      const influencerGroups = this.groupByInfluencer(csvData, limitNum);
      
      console.log(`Processing ${Object.keys(influencerGroups).length} influencers`);
      
      // Process each influencer
      const results = await Promise.all(
        Object.entries(influencerGroups).map(([username, posts]) => 
          this.analyzeInfluencerFromPosts(username, posts)
        )
      );

      return {
        success: true,
        data: {
          total_influencers: results.length,
          influencer_analyses: results,
          timestamp: new Date().toISOString()
        },
        message: `Successfully analyzed ${results.length} influencers`
      };

    } catch (error) {
      console.error('CSV analysis error:', error);
      throw new HttpException(
        `CSV analysis failed: ${error.message}`, 
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  private async readCsvFile(filePath: string): Promise<any[]> {
    return new Promise((resolve, reject) => {
      const results: any[] = [];
      
      fs.createReadStream(filePath)
        .pipe(csv())
        .on('data', (data) => results.push(data))
        .on('end', () => resolve(results))
        .on('error', (error) => reject(error));
    });
  }

  private groupByInfluencer(csvData: any[], limit?: number): Record<string, any[]> {
    const groups: Record<string, any[]> = {};
    
    csvData.forEach((row) => {
      const username = row.username;
      if (!groups[username]) {
        groups[username] = [];
      }
      groups[username].push(row);
    });

    // Apply limit if specified
    if (limit) {
      const limitedGroups: Record<string, any[]> = {};
      const usernames = Object.keys(groups).slice(0, limit);
      usernames.forEach(username => {
        limitedGroups[username] = groups[username];
      });
      return limitedGroups;
    }

    return groups;
  }

  private async analyzeInfluencerFromPosts(username: string, posts: any[]): Promise<any> {
    console.log(`Analyzing influencer: ${username} (${posts.length} posts)`);
    
    const postAnalyses = await Promise.all(
      posts.map(async (post, index) => {
        console.log(`  Analyzing post ${index + 1}/${posts.length} for ${username}`);
        
        // Get first image URL from comma-separated s3_urls
        const firstImageUrl = post.s3_urls.split(',')[0].trim();
        
        try {
          // Download image as base64
          const imageBase64 = await this.downloadImageAsBase64(firstImageUrl);
          
          // Analyze with Gemma
          const response = await this.together.chat.completions.create({
            model: this.model,
            messages: [
              {
                role: "user", 
                content: [
                  { 
                    type: "text", 
                    text: `Analyze this social media post image and provide insights in JSON format:

{
  "visual_elements": {
    "aesthetic_style": "description of visual style",
    "dominant_colors": ["color1", "color2"],
    "composition": "description",
    "setting": "indoor/outdoor/studio/etc"
  },
  "content_themes": {
    "primary_topics": ["topic1", "topic2"],
    "style_category": "fashion/lifestyle/beauty/etc",
    "mood": "description"
  },
  "brand_elements": {
    "visible_brands": ["brand1", "brand2"],
    "promotional_content": true/false
  }
}

Caption: ${post.caption}` 
                  },
                  { 
                    type: "image_url", 
                    image_url: { url: `data:image/jpeg;base64,${imageBase64}` } 
                  }
                ]
              }
            ],
            temperature: 0.3,
            max_tokens: 1500
          });

          return {
            post_link: post.link,
            caption: post.caption,
            posted_at: post.posted_at,
            image_url: firstImageUrl,
            analysis: this.parseAnalysis(response.choices[0]?.message?.content || '')
          };

        } catch (imageError) {
          console.warn(`Failed to analyze image for ${username}:`, imageError.message);
          return {
            post_link: post.link,
            caption: post.caption,
            posted_at: post.posted_at,
            image_url: firstImageUrl,
            analysis: { error: 'Failed to analyze image', raw_error: imageError.message }
          };
        }
      })
    );

    // Generate influencer summary
    const summary = await this.generateInfluencerSummary(username, postAnalyses);

    return {
      username,
      total_posts: posts.length,
      post_analyses: postAnalyses,
      influencer_summary: summary
    };
  }

  private async downloadImageAsBase64(imageUrl: string): Promise<string> {
    try {
      const response = await axios.get(imageUrl, {
        responseType: 'arraybuffer',
        timeout: 10000,
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; InfluencerAnalyzer/1.0)'
        }
      });
      
      return Buffer.from(response.data, 'binary').toString('base64');
    } catch (error) {
      throw new Error(`Failed to download image: ${error.message}`);
    }
  }

  private async generateInfluencerSummary(username: string, postAnalyses: any[]): Promise<any> {
    const validAnalyses = postAnalyses.filter(p => !p.analysis.error);
    
    if (validAnalyses.length === 0) {
      return { error: 'No valid post analyses available for summary' };
    }

    const summaryPrompt = `
Based on the following social media post analyses for influencer @${username}, generate an overall influencer profile:

${validAnalyses.map((post, i) => 
  `Post ${i + 1}: ${JSON.stringify(post.analysis)}\nCaption: ${post.caption.substring(0, 200)}...`
).join('\n\n')}

Provide a comprehensive influencer summary in this JSON format:
{
  "content_analysis": {
    "primary_topics": ["topic1", "topic2", "topic3"],
    "visual_style": {
      "aesthetic": "overall aesthetic description",
      "color_palette": ["dominant color1", "color2"],
      "photography_style": "description",
      "production_quality": "amateur/semi-professional/professional"
    },
    "content_consistency": "high/medium/low",
    "posting_themes": ["theme1", "theme2"]
  },
  "ai_summaries": {
    "brief_description": "One sentence influencer description",
    "detailed_description": "2-3 sentence detailed description",
    "brand_voice": "Communication style description",
    "unique_value_proposition": "What makes them unique",
    "target_audience": "Who they appeal to",
    "collaboration_potential": {
      "best_brand_types": ["type1", "type2"],
      "engagement_style": "description"
    }
  }
}`;

    try {
      const response = await this.together.chat.completions.create({
        model: this.model,
        messages: [{ role: "user", content: summaryPrompt }],
        temperature: 0.2,
        max_tokens: 2000
      });

      return this.parseAnalysis(response.choices[0]?.message?.content || '');
    } catch (error) {
      return { error: 'Failed to generate summary', raw_error: error.message };
    }
  }

  private parseAnalysis(responseText: string): any {
    try {
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      
      return {
        raw_response: responseText,
        parsed: false
      };
    } catch (error) {
      console.warn('Failed to parse JSON response, returning raw text');
      return {
        raw_response: responseText,
        parsed: false,
        error: error.message
      };
    }
  }
}