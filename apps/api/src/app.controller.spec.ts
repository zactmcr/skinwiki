import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ChatService } from './chat.service';

describe('AppController', () => {
  let appController: AppController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [AppService, ChatService],
    }).compile();

    appController = app.get<AppController>(AppController);
  });

  describe('conditions', () => {
    it('returns the list of skin conditions', () => {
      const conditions = appController.getConditions();
      expect(conditions.length).toBeGreaterThan(0);
      expect(conditions.map((c) => c.id)).toContain('acne');
    });
  });

  describe('routines', () => {
    it('returns the seeded routine steps', () => {
      expect(appController.getRoutines().length).toBeGreaterThan(0);
    });

    it('adds and toggles a routine step', () => {
      const step = appController.addRoutineStep({
        name: 'Test Serum',
        brand: 'Test',
        time: '8:00 AM',
        type: 'morning',
      });
      expect(step.completed).toBe(false);
      expect(appController.toggleRoutineStep(step.id)?.completed).toBe(true);
      expect(appController.deleteRoutineStep(step.id)?.id).toBe(step.id);
    });
  });
});
