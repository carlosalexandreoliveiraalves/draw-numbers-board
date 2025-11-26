import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DrawingBoard } from './drawing-board';

describe('DrawingBoard', () => {
  let component: DrawingBoard;
  let fixture: ComponentFixture<DrawingBoard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DrawingBoard]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DrawingBoard);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
