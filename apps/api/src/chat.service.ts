import { Injectable } from '@nestjs/common';
import { GoogleGenerativeAI, SchemaType } from '@google/generative-ai';
import { AppService } from './app.service';

@Injectable()
export class ChatService {
  private genAI: GoogleGenerativeAI;
  private model: any;

  constructor(private appService: AppService) {
    const apiKey = process.env.GEMINI_API_KEY || '';
    this.genAI = new GoogleGenerativeAI(apiKey);
    
    this.model = this.genAI.getGenerativeModel({
      model: "gemini-3.1-flash-lite-preview",
      systemInstruction: `You are a helpful skincare assistant for SkinWiki. 
      You help users manage their skincare routine, search for products, and understand skin conditions.
      You have access to functions to help you perform actions. 
      When a user asks to change something in their routine, search for products, or go to a page, use the appropriate function.
      If a user asks about a skin condition or ingredient, provide a helpful summary.
      Always be professional and encouraging.`,
      tools: [
        {
          functionDeclarations: [
            {
              name: "navigate",
              description: "Navigate the user to a specific page in the application.",
              parameters: {
                type: SchemaType.OBJECT,
                properties: {
                  page: {
                    type: SchemaType.STRING,
                    description: "The name of the page to navigate to (e.g., 'routine', 'analysis', 'profile', 'home', 'login', 'signup', 'onboarding').",
                  },
                },
                required: ["page"],
              },
            },
            {
              name: "add_routine_step",
              description: "Add a completely new product to the user's skincare routine.",
              parameters: {
                type: SchemaType.OBJECT,
                properties: {
                  product_name: {
                    type: SchemaType.STRING,
                    description: "The name of the product to add.",
                  },
                  brand: {
                    type: SchemaType.STRING,
                    description: "The brand of the product.",
                  },
                  time: {
                    type: SchemaType.STRING,
                    description: "The time for the routine step (e.g., '8:30 AM', '9:00 PM').",
                  },
                },
                required: ["product_name", "brand", "time"],
              },
            },
            {
              name: "update_routine_time",
              description: "Update the scheduled time for a product in the user's routine.",
              parameters: {
                type: SchemaType.OBJECT,
                properties: {
                  product_name: {
                    type: SchemaType.STRING,
                    description: "The name or brand of the product in the routine to update.",
                  },
                  new_time: {
                    type: SchemaType.STRING,
                    description: "The new time for the routine step (e.g., '8:30 AM', '9:00 PM').",
                  },
                },
                required: ["product_name", "new_time"],
              },
            },
            {
                name: "search_products",
                description: "Search for skincare products by name or ingredient.",
                parameters: {
                  type: SchemaType.OBJECT,
                  properties: {
                    query: {
                      type: SchemaType.STRING,
                      description: "The search query (e.g., 'cleanser', 'niacinamide').",
                    },
                  },
                  required: ["query"],
                },
              },
          ],
        },
      ],
    });
  }

  async processMessage(text: string, history: any[] = []) {
    if (!process.env.GEMINI_API_KEY) {
      return { 
        text: "I'm sorry, I need a Gemini API Key to function. Please add GEMINI_API_KEY to your .env file.",
        actions: []
      };
    }

    try {
      const chat = this.model.startChat({
        history: history
      });
      const result = await chat.sendMessage(text);
      const response = await result.response;
      const calls = response.functionCalls();

      const actions: any[] = [];
      let replyText = "";
      
      try {
        replyText = response.text();
      } catch (e) {
        // text() might throw if function calling was the only output
        replyText = "";
      }

      if (calls && calls.length > 0) {
        for (const call of calls) {
          if (call.name === "navigate") {
            const pageMap = {
              routine: '/routine',
              analysis: '/analysis',
              profile: '/profile',
              home: '/',
              login: '/login',
              signup: '/signup',
              onboarding: '/onboarding'
            };
            const path = pageMap[call.args.page] || '/';
            actions.push({ label: `Go to ${call.args.page}`, action: 'navigate', value: path });
            if (!replyText) replyText = `Sure thing! Taking you to your ${call.args.page} page...`;
          } 
          
          if (call.name === "update_routine_time") {
            const { product_name, new_time } = call.args;
            const routines = this.appService.getRoutines();
            const target = routines.find((r: any) => 
                r.name.toLowerCase().includes((product_name as string).toLowerCase()) || 
                r.brand.toLowerCase().includes((product_name as string).toLowerCase())
            );

            if (target) {
                this.appService.updateRoutineStep(target.id, { time: new_time as string, type: (new_time as string).toUpperCase().includes('PM') ? 'night' : 'morning' });
                if (!replyText) replyText = `Done! I've moved your ${target.name} to ${new_time}.`;
                actions.push({ label: 'Refresh Page', action: 'refresh', value: '' });
            } else {
                if (!replyText) replyText = `I couldn't find "${product_name}" in your routine.`;
            }
          }
          
          if (call.name === "add_routine_step") {
            const { product_name, brand, time } = call.args;
            this.appService.addRoutineStep({
              name: product_name as string,
              brand: brand as string,
              time: time as string,
              type: (time as string).toUpperCase().includes('PM') ? 'night' : 'morning'
            });
            if (!replyText) replyText = `Awesome! I've added ${brand} ${product_name} to your routine at ${time}.`;
            actions.push({ label: 'View Routine', action: 'navigate', value: '/routine' });
            actions.push({ label: 'Refresh Page', action: 'refresh', value: '' });
          }

          if (call.name === "search_products") {
            const { query } = call.args;
            const results = await this.appService.search(query as string);
            if (!replyText) replyText = `I found some products for "${query}". Check them out on the search results page!`;
            actions.push({ label: 'View Results', action: 'navigate', value: `/?q=${encodeURIComponent(query as string)}` });
          }
        }
      }

      // Final fallback if everything is empty
      if (!replyText) replyText = "I've processed your request.";

      return {
        text: replyText,
        actions: actions
      };
    } catch (error: any) {
      console.error('Gemini API Error:', error);
      return { 
        text: `Gemini API Error: ${error.message || 'Unknown error'}`,
        actions: []
      };
    }
  }

  async generateLogSummary(logs: any[]) {
    if (!process.env.GEMINI_API_KEY || logs.length === 0) {
      return { summary: "No summary available yet.", repeatingThemes: [] };
    }

    try {
      const prompt = `Analyze the following daily skincare logs and provide a short summary of how the user's skin is doing, along with a list of any repeating themes or recurring issues they mention. Return ONLY a valid JSON object in this format: { "summary": "...", "repeatingThemes": ["theme1", "theme2"] }
      
      Logs:
      ${JSON.stringify(logs)}`;
      
      const result = await this.model.generateContent(prompt);
      const text = result.response.text();
      // Try to parse JSON from the response. It might be wrapped in markdown code blocks.
      const jsonStr = text.replace(/```json/g, '').replace(/```/g, '').trim();
      return JSON.parse(jsonStr);
    } catch (e) {
      console.error("Error generating log summary:", e);
      return { summary: "Failed to generate summary.", repeatingThemes: [] };
    }
  }
}
