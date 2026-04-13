import { Controller, Get, Param, Query, Post, Body, Patch, Delete } from '@nestjs/common';
import { AppService } from './app.service';
import { ChatService } from './chat.service';

@Controller('api')
export class AppController {
  constructor(
    private readonly appService: AppService,
    private readonly chatService: ChatService
  ) {}

  @Get('routines')
  getRoutines(@Query('date') date?: string) {
    return this.appService.getRoutines(date);
  }

  @Post('routines')
  addRoutineStep(@Body() step: any) {
    return this.appService.addRoutineStep(step);
  }

  @Patch('routines/:id/toggle')
  toggleRoutineStep(@Param('id') id: string) {
    return this.appService.toggleRoutineStep(id);
  }

  @Delete('routines/:id')
  deleteRoutineStep(@Param('id') id: string) {
    return this.appService.deleteRoutineStep(id);
  }

  @Patch('routines/:id')
  updateRoutineStep(@Param('id') id: string, @Body() updates: any) {
    return this.appService.updateRoutineStep(id, updates);
  }

  @Post('chat')
  async chat(@Body('text') text: string, @Body('history') history: any[]) {
    // We'll need ChatService here
    return await this.chatService.processMessage(text, history);
  }

  @Get('logs')
  getLogs() {
    return this.appService.getLogs();
  }

  @Post('logs')
  addLog(@Body('note') note: string) {
    return this.appService.addLog(note);
  }

  @Patch('logs/:id')
  updateLog(@Param('id') id: string, @Body('note') note: string) {
    return this.appService.updateLog(id, note);
  }

  @Delete('logs/:id')
  deleteLog(@Param('id') id: string) {
    return this.appService.deleteLog(id);
  }

  @Get('logs/summary')
  async getLogSummary() {
    const logs = this.appService.getLogs();
    return await this.chatService.generateLogSummary(logs);
  }

  @Get('search')
  async search(@Query('q') q: string) {
    return await this.appService.search(q || '');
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
  async getProduct(@Param('id') id: string) {
    return await this.appService.getProduct(id);
  }
}
