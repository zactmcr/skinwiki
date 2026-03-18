import { Controller, Get, Param, Query } from '@nestjs/common';
import { AppService } from './app.service';

@Controller('api')
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get('search')
  search(@Query('q') q: string) {
    return this.appService.search(q || '');
  }

  @Get('conditions')
  getConditions() {
    return this.appService.getConditions();
  }

  @Get('conditions/:id')
  getCondition(@Param('id') id: string) {
    return this.appService.getCondition(id);
  }

  @Get('ingredients')
  getIngredients() {
    return this.appService.getIngredients();
  }

  @Get('ingredients/:id')
  getIngredient(@Param('id') id: string) {
    return this.appService.getIngredient(id);
  }

  @Get('products')
  getProducts() {
    return this.appService.getProducts();
  }

  @Get('products/:id')
  getProduct(@Param('id') id: string) {
    return this.appService.getProduct(id);
  }
}
