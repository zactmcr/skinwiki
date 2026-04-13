import { SchemaType } from '@google/generative-ai';

export interface ActionParameter {
  type: SchemaType;
  description?: string;
  properties?: Record<string, any>;
  required?: string[];
}

export interface AppAction {
  id: string;
  description: string;
  parameters: ActionParameter;
  handler: (params: any, services: any) => Promise<any>;
}

export const ACTION_REGISTRY: AppAction[] = [
  {
    id: 'add_routine_step',
    description: 'Add a new product to the user\'s skincare routine.',
    parameters: {
      type: SchemaType.OBJECT,
      properties: {
        product_name: { type: SchemaType.STRING, description: 'Name of the product.' },
        brand: { type: SchemaType.STRING, description: 'Brand of the product.' },
        time: { type: SchemaType.STRING, description: 'Time (e.g., "8:30 AM").' },
        frequency: { 
          type: SchemaType.STRING, 
          description: 'How often to perform this step: "daily", "weekly", "biweekly", "monthly". Defaults to "daily".' 
        },
        daysOfWeek: { 
          type: SchemaType.ARRAY, 
          items: { type: SchemaType.NUMBER },
          description: 'For weekly/biweekly: Array of days (0=Sunday, 6=Saturday). e.g. [1, 3, 5] for Mon/Wed/Fri.' 
        },
        dayOfMonth: { 
          type: SchemaType.NUMBER, 
          description: 'For monthly: Day of the month (1-31).' 
        }
      },
      required: ['product_name', 'brand', 'time'],
    },
    handler: async (params, { appService }) => {
      return appService.addRoutineStep({
        name: params.product_name,
        brand: params.brand,
        time: params.time,
        type: params.time.toUpperCase().includes('PM') ? 'night' : 'morning',
        frequency: params.frequency || 'daily',
        daysOfWeek: params.daysOfWeek,
        dayOfMonth: params.dayOfMonth
      });
    }
  },
  {
    id: 'update_routine_time',
    description: 'Update the scheduled time or frequency for a product already in the routine.',
    parameters: {
      type: SchemaType.OBJECT,
      properties: {
        product_name: { type: SchemaType.STRING, description: 'Name/brand of the product to update.' },
        new_time: { type: SchemaType.STRING, description: 'New time (e.g., "9:00 PM").' },
        frequency: { type: SchemaType.STRING, description: '"daily", "weekly", "biweekly", "monthly"' },
        daysOfWeek: { type: SchemaType.ARRAY, items: { type: SchemaType.NUMBER } },
        dayOfMonth: { type: SchemaType.NUMBER }
      },
      required: ['product_name'],
    },
    handler: async (params, { appService }) => {
      const routines = appService.getRoutines();
      const target = routines.find((r: any) => 
        r.name.toLowerCase().includes(params.product_name.toLowerCase()) || 
        r.brand.toLowerCase().includes(params.product_name.toLowerCase())
      );

      if (target) {
        const updates: any = {};
        if (params.new_time) {
          updates.time = params.new_time;
          updates.type = params.new_time.toUpperCase().includes('PM') ? 'night' : 'morning';
        }
        if (params.frequency) updates.frequency = params.frequency;
        if (params.daysOfWeek) updates.daysOfWeek = params.daysOfWeek;
        if (params.dayOfMonth) updates.dayOfMonth = params.dayOfMonth;

        return appService.updateRoutineStep(target.id, updates);
      }
      throw new Error(`Product "${params.product_name}" not found in routine.`);
    }
  },
  {
    id: 'search_products',
    description: 'Search for skincare products by name or ingredient.',
    parameters: {
      type: SchemaType.OBJECT,
      properties: {
        query: { type: SchemaType.STRING, description: 'Search query.' },
      },
      required: ['query'],
    },
    handler: async (params, { appService }) => {
      return appService.search(params.query);
    }
  },
  {
    id: 'record_daily_skin_log',
    description: 'Record a daily skin log, note, or journal entry about how the skin feels or its condition.',
    parameters: {
      type: SchemaType.OBJECT,
      properties: {
        note: { type: SchemaType.STRING, description: 'The text content of the skin log or journal entry.' },
      },
      required: ['note'],
    },
    handler: async (params, { appService }) => {
      return appService.addLog(params.note);
    }
  },
  {
    id: 'get_skin_analysis',
    description: 'Analyze all daily skin logs and provide a summary of trends, improvements, and recurring issues.',
    parameters: {
      type: SchemaType.OBJECT,
      properties: {},
    },
    handler: async (params, { appService, chatService }) => {
      const logs = appService.getLogs();
      if (logs.length === 0) return { summary: "No logs found to analyze yet." };
      return chatService.generateLogSummary(logs);
    }
  },
  {
    id: 'delete_routine_step',
    description: 'Remove a product from the user\'s skincare routine.',
    parameters: {
      type: SchemaType.OBJECT,
      properties: {
        product_name: { type: SchemaType.STRING, description: 'The name or brand of the product to remove.' },
      },
      required: ['product_name'],
    },
    handler: async (params, { appService }) => {
      const routines = appService.getRoutines();
      const target = routines.find((r: any) => 
        r.name.toLowerCase().includes(params.product_name.toLowerCase()) || 
        r.brand.toLowerCase().includes(params.product_name.toLowerCase())
      );

      if (target) {
        return appService.deleteRoutineStep(target.id);
      }
      throw new Error(`Product "${params.product_name}" not found in routine.`);
    }
  },
  {
    id: 'navigate',
    description: 'Navigate the user to a specific page.',
    parameters: {
      type: SchemaType.OBJECT,
      properties: {
        page: { 
          type: SchemaType.STRING, 
          description: 'Page name: "routine", "analysis", "profile", "home".' 
        },
      },
      required: ['page'],
    },
    handler: async (params) => {
      const pageMap = {
        routine: '/routine',
        analysis: '/analysis',
        profile: '/profile',
        home: '/'
      };
      return { path: pageMap[params.page] || '/' };
    }
  }
];
