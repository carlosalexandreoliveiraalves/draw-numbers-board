import { TestBed } from '@angular/core/testing';

import { DrawingBoard } from './drawing-board';

describe('DrawingBoard', () => {
  let service: DrawingBoard;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DrawingBoard);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
