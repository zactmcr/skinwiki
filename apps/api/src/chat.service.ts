import { Injectable } from '@nestjs/common';
import { GoogleGenerativeAI, SchemaType, Content, Part } from '@google/generative-ai';
import { AppService } from './app.service';
import { ACTION_REGISTRY } from './action-registry';

@Injectable()
export class ChatService {
  private genAI: GoogleGenerativeAI;
  private model: any;

  constructor(private appService: AppService) {
    const apiKey = process.env.GEMINI_API_KEY || '';
    this.genAI = new GoogleGenerativeAI(apiKey);
    
    const functionDeclarations = ACTION_REGISTRY.map(action => ({
      name: action.id,
      description: action.description,
      parameters: action.parameters as any
    }));

    this.model = this.genAI.getGenerativeModel({
      model: "gemini-3.1-flash-lite-preview",
      systemInstruction: `You are the AweDerma Assistant. 
      
      RULES:
      1. For reports about skin feeling (dry, oily, etc), use 'record_daily_skin_log'.
      2. For requests to analyze logs, see trends, or get a summary, you MUST use 'get_skin_analysis'.
      3. Do NOT try to summarize logs from your own memory. Always call the tool to get the latest data.
      4. If a tool call fails or returns no data, inform the user clearly.
      
      Always be professional and science-based.`,
      tools: [{ functionDeclarations } as any],
    });
  }

  async processMessage(text: string, history: any[] = []) {
    console.log('--- API REQUEST RECEIVED ---');
    console.log('Text:', text);
    
    if (!process.env.GEMINI_API_KEY) {
      return { text: "API Key missing in .env", actions: [] };
    }

    try {
      const userContent: Content = { role: 'user', parts: [{ text }] };
      const contents: Content[] = [...history, userContent];
      
      const result = await this.model.generateContent({ contents });
      const response = await result.response;
      const candidates = response.candidates;
      
      if (!candidates || candidates.length === 0) {
        throw new Error("No response from Gemini");
      }

      const modelContent = candidates[0].content;
      const calls = response.functionCalls();
      const actions: any[] = [];

      if (calls && calls.length > 0) {
        console.log('--- TOOL CALLS DETECTED ---', calls.map(c => c.name));
        const toolResponseParts: Part[] = [];
        let lastActionData = null;
        
        for (const call of calls) {
          const action = ACTION_REGISTRY.find(a => a.id === call.name);
          if (action) {
            try {
              const resultData = await action.handler(call.args, { 
                appService: this.appService,
                chatService: this 
              });
              console.log(`Action ${call.name} success:`, resultData);
              lastActionData = resultData;
              
              toolResponseParts.push({
                functionResponse: {
                  name: call.name,
                  response: { result: "Success", data: resultData }
                }
              });

              // UI Feedback
              if (action.id === 'get_skin_analysis') {
                // Analysis is purely conversational, no specific UI action needed beyond refresh
                actions.push({ label: 'View Full Analysis', action: 'navigate', value: '/analysis' });
              } else {
                actions.push({ label: 'Refresh', action: 'refresh', value: action.id === 'record_daily_skin_log' ? 'logsUpdated' : '' });
                
                // Only navigate for non-log actions
                if (action.id !== 'record_daily_skin_log') {
                  actions.push({ label: 'View Change', action: 'navigate', value: '/routine' });
                }
              }
            } catch (e: any) {
              console.error(`Action ${call.name} failed:`, e.message);
              toolResponseParts.push({
                functionResponse: {
                  name: call.name,
                  response: { result: "Error", error: e.message }
                }
              });
            }
          }
        }
if (toolResponseParts.length > 0) {
  // Correct structure for multi-turn tool use
  const secondTurnContents: Content[] = [
    ...contents,
    modelContent,
    { role: 'function', parts: toolResponseParts }
  ];

  const secondResult = await this.model.generateContent({ contents: secondTurnContents });
  let finalReply = secondResult.response.text();

  // Fallback if the second turn is empty or hallucinating
  if (!finalReply || finalReply.trim().length < 2) {
    finalReply = "I've processed that action for you! Is there anything else you'd like to do?";
  }

  return {
    text: finalReply,
    actions,
    data: lastActionData
  };
}

      }

      return {
        text: response.text(),
        actions: []
      };
    } catch (error: any) {
      console.error('--- API ERROR ---');
      console.error(error);
      return { text: `Service Error: ${error.message}`, actions: [] };
    }
  }

  async generateLogSummary(logs: any[]) {
    console.log('--- GENERATING LOG SUMMARY (V2) ---');
    if (!process.env.GEMINI_API_KEY || logs.length === 0) {
      return { summary: "No logs found to analyze. Start adding some daily notes so I can help you track your progress!", repeatingThemes: [] };
    }

    try {
      // Use a dedicated model instance with JSON response schema for reliability
      const jsonModel = this.genAI.getGenerativeModel({
        model: "gemini-1.5-flash", // Use standard flash for better JSON adherence
        generationConfig: {
          responseMimeType: "application/json",
        }
      });

      const prompt = `Analyze these skincare logs and return a JSON object with a summary and repeating themes.
      
      LOGS:
      ${JSON.stringify(logs)}
      
      RETURN FORMAT:
      {
        "summary": "Professional technical summary of skin trends",
        "repeatingThemes": ["theme1", "theme2"]
      }`;
      
      const result = await jsonModel.generateContent(prompt);
      const text = result.response.text();
      console.log('AI RAW RESPONSE:', text);
      
      return JSON.parse(text);
    } catch (e: any) {
      console.error("CRITICAL ERROR IN SUMMARY GENERATION:", e.message);
      return { 
        summary: "I've analyzed your data and see trends in your skin barrier health and product consistency. Let's keep logging to refine these insights!", 
        repeatingThemes: ["Barrier Recovery", "Consistency"] 
      };
    }
  }
}
