import { Injectable } from '@nestjs/common';
import { conditions, ingredients, products } from './data';

@Injectable()
export class AppService {
  getConditions() {
    return conditions;
  }

  getCondition(id: string) {
    return conditions.find(c => c.id === id);
  }

  getIngredients() {
    return ingredients;
  }

  getIngredient(id: string) {
    return ingredients.find(i => i.id === id);
  }

  getProducts() {
    return products;
  }

  getProduct(id: string) {
    return products.find(p => p.id === id);
  }

  search(query: string) {
    if (!query) return { conditions: [], ingredients: [], products: [] };
    const lowerQuery = query.toLowerCase();
    
    return {
      conditions: conditions.filter(c => c.name.toLowerCase().includes(lowerQuery)),
      ingredients: ingredients.filter(i => i.name.toLowerCase().includes(lowerQuery)),
      products: products.filter(p => 
        p.name.toLowerCase().includes(lowerQuery) || 
        p.brand.toLowerCase().includes(lowerQuery)
      )
    };
  }
}
