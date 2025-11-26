import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, ElementRef, signal, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-drawing-board',
  imports: [CommonModule, FormsModule],
  templateUrl: './drawing-board.html',
  styleUrl: './drawing-board.css',
})
export class DrawingBoard implements AfterViewInit {
  @ViewChild('canvas') canvasRef!: ElementRef<HTMLCanvasElement>;

  isDrawing = false;
  lineWidth = signal(5);
  strokeColor = signal('#250052');
  private ctx!: CanvasRenderingContext2D;

  ngAfterViewInit(): void {
    const canvas = this.canvasRef.nativeElement;
    this.ctx = canvas.getContext('2d')!;

    // Ajusta o tamanho do canvas para o tamanho do elemento pai visual
    this.resizeCanvas();
    window.addEventListener('resize', () => this.resizeCanvas());
  }

  resizeCanvas() {
    const canvas = this.canvasRef.nativeElement;
    const parent = canvas.parentElement;
    if (parent) {
      canvas.width = parent.clientWidth;
      canvas.height = parent.clientHeight;
      // Reaplicar estilos de contexto após resize
      this.updateContextStyles();
    }
  }

  updateContextStyles() {
    this.ctx.lineWidth = this.lineWidth();
    this.ctx.lineCap = 'round';
    this.ctx.strokeStyle = this.strokeColor();
  }

  // --- Lógica de Desenho ---

  startDrawing(e: MouseEvent | TouchEvent) {
    this.isDrawing = true;
    this.updateContextStyles();
    this.draw(e); // Desenha o ponto inicial
  }

  stopDrawing() {
    this.isDrawing = false;
    this.ctx.beginPath(); // Reseta o path para não conectar linhas distantes
  }

  draw(e: MouseEvent | TouchEvent) {
    if (!this.isDrawing) return;

    let clientX, clientY;

    if (e instanceof MouseEvent) {
      clientX = e.clientX;
      clientY = e.clientY;
    } else {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    }

    // Calcular posição relativa ao canvas
    const rect = this.canvasRef.nativeElement.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    this.ctx.lineTo(x, y);
    this.ctx.stroke();
    this.ctx.beginPath();
    this.ctx.moveTo(x, y);
  }

  // --- Ações da Toolbar ---

  clearBoard() {
    const canvas = this.canvasRef.nativeElement;
    this.ctx.clearRect(0, 0, canvas.width, canvas.height);
  }

  changeColor(color: string) {
    this.strokeColor.set(color);
  }

  download() {
    const link = document.createElement('a');
    link.download = 'meu-desenho-arch-convo.png';
    link.href = this.canvasRef.nativeElement.toDataURL();
    link.click();
  }
}
