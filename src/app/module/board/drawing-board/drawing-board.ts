import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, ElementRef, inject, signal, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { drawingService } from '../services/drawing-board';

@Component({
  selector: 'app-drawing-board',
  imports: [CommonModule, FormsModule],
  templateUrl: './drawing-board.html',
  styleUrl: './drawing-board.css',
})
export class DrawingBoard implements AfterViewInit {
  @ViewChild('canvas') canvasRef!: ElementRef<HTMLCanvasElement>;

  private drawingService = inject(drawingService);
  lineWidth = signal(150);
  strokeColor = signal('#250052');

  drawnLabel = signal('');
  isUploading = signal(false);

  isDrawing = false;
  private ctx!: CanvasRenderingContext2D;

  ngAfterViewInit(): void {
    const canvas = this.canvasRef.nativeElement;
    this.ctx = canvas.getContext('2d')!;

    this.resizeCanvas();
    window.addEventListener('resize', () => this.resizeCanvas());
  }

  resizeCanvas() {
    const canvas = this.canvasRef.nativeElement;
    const parent = canvas.parentElement;
    if (parent) {
      canvas.width = parent.clientWidth;
      canvas.height = parent.clientHeight;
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
    this.draw(e);
  }

  stopDrawing() {
    this.isDrawing = false;
    this.ctx.beginPath(); // Quebra a linha para não conectar pontos distantes
  }

  draw(e: MouseEvent | TouchEvent) {
    if (!this.isDrawing) return;

    let clientX, clientY;

    if (e instanceof MouseEvent) {
      clientX = e.clientX;
      clientY = e.clientY;
    } else {
      // Suporte a Touch (Celular/Tablet)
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

  // Download Local (Opcional, mas útil para debug)
  download() {
    const link = document.createElement('a');
    link.download = 'meu-desenho-arch-convo.png';
    link.href = this.canvasRef.nativeElement.toDataURL();
    link.click();
  }

  // --- NOVA LÓGICA: Enviar para Nuvem via Service ---
  uploadToCloud() {
    // 1. Validação
    if (!this.drawnLabel()) {
      alert('Por favor, digite qual número você desenhou!');
      return;
    }

    // 2. Trava a UI
    this.isUploading.set(true);

    // 3. Pega a imagem crua
    const imageBase64 = this.canvasRef.nativeElement.toDataURL('image/png');

    // 4. Chama o Service
    this.drawingService.uploadDrawing(imageBase64, this.drawnLabel()).subscribe({
      next: (response) => {
        console.log('Upload Sucesso:', response);
        alert(`Salvo com sucesso! ID: ${response.id}`);

        // Limpa tudo para o próximo desenho
        this.clearBoard();
        this.drawnLabel.set('');
        this.isUploading.set(false);
      },
      error: (err: any) => {
        console.error('Erro no upload:', err);
        alert('Erro ao salvar no Drive. Verifique o console.');
        this.isUploading.set(false);
      },
    });
  }
}
