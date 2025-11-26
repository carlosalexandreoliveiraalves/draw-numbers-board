import { Routes } from '@angular/router';
import { Home } from './core/template/home/home';
import { DrawingBoard } from './module/board/drawing-board/drawing-board';

export const routes: Routes = [
  {
    path: '',
    component: Home,
    children: [
      {
        path: '',
        component: DrawingBoard
      }
    ]
  },
];
