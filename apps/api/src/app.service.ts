import { Injectable } from '@nestjs/common';
import { conditions, ingredients, products, routines, RoutineStep, DailyLog, dailyLogs } from './data';

@Injectable()
export class AppService {
  private localRoutines: RoutineStep[] = [...routines];
  private localLogs: DailyLog[] = [...dailyLogs];
  private OPEN_BEAUTY_SEARCH_URL = 'https://world.openbeautyfacts.org/cgi/search.pl';
  private OPEN_BEAUTY_PRODUCT_URL = 'https://world.openbeautyfacts.org/api/v2/product';

  getRoutines(dateStr?: string) {
    if (!dateStr) return this.localRoutines;

    const date = new Date(dateStr);
    const dayOfWeek = date.getDay();
    const dayOfMonth = date.getDate();

    return this.localRoutines.filter(step => {
      if (!step.frequency || step.frequency === 'daily') return true;
      
      if (step.frequency === 'weekly') {
        return step.daysOfWeek?.includes(dayOfWeek);
      }
      
      if (step.frequency === 'biweekly') {
        // Simple biweekly logic: check if the number of weeks since a reference date is even
        const referenceDate = new Date('2024-01-01'); // Fixed Monday
        const weeks = Math.floor((date.getTime() - referenceDate.getTime()) / (1000 * 60 * 60 * 24 * 7));
        return weeks % 2 === 0 && step.daysOfWeek?.includes(dayOfWeek);
      }
      
      if (step.frequency === 'monthly') {
        return step.dayOfMonth === dayOfMonth;
      }

      return true;
    });
  }

  addRoutineStep(step: Omit<RoutineStep, 'id' | 'completed'>) {
    const newStep: RoutineStep = {
      ...step,
      id: Math.random().toString(36).substr(2, 9),
      completed: false,
      frequency: step.frequency || 'daily',
    };
    this.localRoutines.push(newStep);
    return newStep;
  }

  toggleRoutineStep(id: string) {
    const step = this.localRoutines.find((r) => r.id === id);
    if (step) {
      step.completed = !step.completed;
    }
    return step;
  }

  deleteRoutineStep(id: string) {
    const index = this.localRoutines.findIndex((r) => r.id === id);
    if (index !== -1) {
      const deleted = this.localRoutines.splice(index, 1);
      return deleted[0];
    }
    return null;
  }

  updateRoutineStep(id: string, updates: Partial<RoutineStep>) {
    const index = this.localRoutines.findIndex((r) => r.id === id);
    if (index !== -1) {
      this.localRoutines[index] = { ...this.localRoutines[index], ...updates };
      return this.localRoutines[index];
    }
    return null;
  }

  getLogs() {
    return this.localLogs.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  addLog(note: string) {
    const newLog: DailyLog = {
      id: Math.random().toString(36).substr(2, 9),
      date: new Date().toISOString().split('T')[0],
      note,
    };
    this.localLogs.push(newLog);
    return newLog;
  }

  updateLog(id: string, note: string) {
    const log = this.localLogs.find((l) => l.id === id);
    if (log) {
      // Record history
      if (!log.history) log.history = [];
      log.history.push({ note: log.note, timestamp: Date.now() });
      
      log.note = note;
      return log;
    }
    return null;
  }

  deleteLog(id: string) {
    const index = this.localLogs.findIndex((l) => l.id === id);
    if (index !== -1) {
      const deleted = this.localLogs.splice(index, 1);
      return deleted[0];
    }
    return null;
  }

  getConditions() {
    return conditions;
  }

  getCondition(id: string) {
    return conditions.find((c) => c.id === id);
  }

  getIngredients() {
    return ingredients;
  }

  getIngredient(id: string) {
    return ingredients.find((i) => i.id === id);
  }

  getProducts() {
    return products;
  }

  async getProduct(id: string) {
    // Check local products first
    const localProduct = products.find((p) => p.id === id);
    if (localProduct) return localProduct;

    // If not found locally and looks like a barcode, check Open Beauty Facts
    if (/^\d+$/.test(id)) {
      try {
        const response = await fetch(`${this.OPEN_BEAUTY_PRODUCT_URL}/${id}.json?fields=product_name,brands,image_url,ingredients_text,categories`);
        const data = await response.json();
        
        if (data.status === 1 && data.product) {
          return {
            id: data.code,
            brand: data.product.brands || 'Unknown Brand',
            name: data.product.product_name || 'Unnamed Product',
            price: 0,
            image: data.product.image_url || 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&q=80&w=600',
            ingredientIds: [], // We could try to map these from ingredients_text if needed
            description: data.product.ingredients_text,
            category: data.product.categories
          };
        }
      } catch (error) {
        console.error('Error fetching product from Open Beauty Facts:', error);
      }
    }

    return null;
  }

  async search(query: string) {
    if (!query) return { conditions: [], ingredients: [], products: [] };
    const lowerQuery = query.toLowerCase();

    // 1. Search local conditions and ingredients
    const filteredConditions = conditions.filter((c) => c.name.toLowerCase().includes(lowerQuery));
    const filteredIngredients = ingredients.filter((i) => i.name.toLowerCase().includes(lowerQuery));
    
    // 2. Search Open Beauty Facts for products
    let externalProducts: any[] = [];
    try {
      const searchUrl = `${this.OPEN_BEAUTY_SEARCH_URL}?search_terms=${encodeURIComponent(query)}&search_simple=1&action=process&json=1&page_size=10&fields=product_name,brands,image_url,code`;
      const response = await fetch(searchUrl);
      const data = await response.json();
      
      if (data.products) {
        externalProducts = data.products.map(p => ({
          id: p.code,
          brand: p.brands || 'Unknown Brand',
          name: p.product_name || 'Unnamed Product',
          price: 0,
          image: p.image_url || 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&q=80&w=600',
          ingredientIds: []
        })).filter(p => p.name !== 'Unnamed Product');
      }
    } catch (error) {
      console.error('Error searching Open Beauty Facts:', error);
    }

    // 3. Combine with local products that match (optional, but good for testing)
    const localMatches = products.filter(
      (p) =>
        p.name.toLowerCase().includes(lowerQuery) ||
        p.brand.toLowerCase().includes(lowerQuery),
    );

    // Merge and remove duplicates by ID
    const allProducts = [...localMatches];
    const existingIds = new Set(allProducts.map(p => p.id));
    
    for (const p of externalProducts) {
      if (!existingIds.has(p.id)) {
        allProducts.push(p);
        existingIds.add(p.id);
      }
    }

    return {
      conditions: filteredConditions,
      ingredients: filteredIngredients,
      products: allProducts,
    };
  }
}
