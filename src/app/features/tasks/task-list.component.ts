import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TaskService } from '../../services/task.service';
import { Task, TaskStatus, LoadingState } from '../../models/task.interface';

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="task-container">
      <header class="task-header">
        <h1>📋 Gestión de Tareas</h1>
        <p>Lista de tareas obtenidas desde el backend NestJS</p>
        <button 
          class="refresh-btn" 
          (click)="loadTasks()" 
          [disabled]="loadingState.isLoading">
          <span class="refresh-icon">🔄</span>
          {{ loadingState.isLoading ? 'Cargando...' : 'Actualizar' }}
        </button>
      </header>

      <!-- Loading State -->
      <div *ngIf="loadingState.isLoading" class="loading-container">
        <div class="spinner"></div>
        <p>Cargando tareas...</p>
      </div>

      <!-- Error State -->
      <div *ngIf="loadingState.error" class="error-container">
        <div class="error-icon">⚠️</div>
        <h3>Error al cargar las tareas</h3>
        <p>{{ loadingState.error }}</p>
        <button class="retry-btn" (click)="loadTasks()">
          Reintentar
        </button>
      </div>

      <!-- Tasks Table -->
      <div *ngIf="!loadingState.isLoading && !loadingState.error" class="table-container">
        <div *ngIf="tasks.length === 0" class="empty-state">
          <div class="empty-icon">📝</div>
          <h3>No hay tareas disponibles</h3>
          <p>No se encontraron tareas en el sistema</p>
        </div>

        <table *ngIf="tasks.length > 0" class="tasks-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre de la Tarea</th>
              <th>Fecha Límite</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let task of tasks; trackBy: trackByTaskId" class="task-row">
              <td class="task-id">{{ task.id }}</td>
              <td class="task-name">{{ task.name }}</td>
              <td class="task-date">{{ formatDate(task.due_date) }}</td>
              <td class="task-status">
                <span 
                  class="status-badge" 
                  [ngClass]="getStatusClass(task.status)">
                  {{ getStatusText(task.status) }}
                </span>
              </td>
            </tr>
          </tbody>
        </table>

        <!-- Task Summary -->
        <div *ngIf="tasks.length > 0" class="task-summary">
          <div class="summary-item">
            <strong>Total:</strong> {{ tasks.length }} tareas
          </div>
          <div class="summary-item">
            <strong>Completadas:</strong> {{ getTaskCountByStatus('completed') }}
          </div>
          <div class="summary-item">
            <strong>En progreso:</strong> {{ getTaskCountByStatus('in_progress') }}
          </div>
          <div class="summary-item">
            <strong>Pendientes:</strong> {{ getTaskCountByStatus('pending') }}
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .task-container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 20px;
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    }

    .task-header {
      text-align: center;
      margin-bottom: 30px;
      padding: 20px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border-radius: 12px;
      box-shadow: 0 4px 15px rgba(0,0,0,0.1);
    }

    .task-header h1 {
      margin: 0 0 10px 0;
      font-size: 2.5rem;
      font-weight: 600;
    }

    .task-header p {
      margin: 0 0 20px 0;
      opacity: 0.9;
      font-size: 1.1rem;
    }

    .refresh-btn {
      background: rgba(255,255,255,0.2);
      color: white;
      border: 2px solid rgba(255,255,255,0.3);
      padding: 12px 24px;
      border-radius: 25px;
      cursor: pointer;
      font-size: 16px;
      font-weight: 500;
      transition: all 0.3s ease;
      display: inline-flex;
      align-items: center;
      gap: 8px;
    }

    .refresh-btn:hover:not(:disabled) {
      background: rgba(255,255,255,0.3);
      transform: translateY(-2px);
    }

    .refresh-btn:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .refresh-icon {
      display: inline-block;
      animation: spin 2s linear infinite;
    }

    @keyframes spin {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }

    .loading-container, .error-container {
      text-align: center;
      padding: 60px 20px;
      background: #f8f9fa;
      border-radius: 12px;
      margin: 20px 0;
    }

    .spinner {
      width: 50px;
      height: 50px;
      border: 5px solid #e3e3e3;
      border-top: 5px solid #667eea;
      border-radius: 50%;
      animation: spin 1s linear infinite;
      margin: 0 auto 20px;
    }

    .error-container {
      background: #fff5f5;
      border: 1px solid #fed7d7;
      color: #c53030;
    }

    .error-icon {
      font-size: 3rem;
      margin-bottom: 15px;
    }

    .retry-btn {
      background: #e53e3e;
      color: white;
      border: none;
      padding: 12px 24px;
      border-radius: 6px;
      cursor: pointer;
      font-size: 16px;
      margin-top: 15px;
      transition: background 0.3s ease;
    }

    .retry-btn:hover {
      background: #c53030;
    }

    .empty-state {
      text-align: center;
      padding: 60px 20px;
      color: #666;
    }

    .empty-icon {
      font-size: 4rem;
      margin-bottom: 20px;
    }

    .table-container {
      background: white;
      border-radius: 12px;
      box-shadow: 0 4px 6px rgba(0,0,0,0.1);
      overflow: hidden;
    }

    .tasks-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 16px;
    }

    .tasks-table th {
      background: #f7fafc;
      color: #2d3748;
      font-weight: 600;
      padding: 16px;
      text-align: left;
      border-bottom: 2px solid #e2e8f0;
    }

    .tasks-table td {
      padding: 16px;
      border-bottom: 1px solid #e2e8f0;
    }

    .task-row:hover {
      background: #f7fafc;
    }

    .task-id {
      font-weight: 600;
      color: #667eea;
      width: 80px;
    }

    .task-name {
      font-weight: 500;
      color: #2d3748;
    }

    .task-date {
      color: #4a5568;
      font-family: monospace;
    }

    .status-badge {
      padding: 6px 12px;
      border-radius: 20px;
      font-size: 14px;
      font-weight: 500;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .status-pending {
      background: #fef5e7;
      color: #c05621;
      border: 1px solid #fbd38d;
    }

    .status-in-progress {
      background: #ebf8ff;
      color: #2b6cb0;
      border: 1px solid #90cdf4;
    }

    .status-completed {
      background: #f0fff4;
      color: #276749;
      border: 1px solid #9ae6b4;
    }

    .status-cancelled {
      background: #fff5f5;
      color: #c53030;
      border: 1px solid #fed7d7;
    }

    .task-summary {
      display: flex;
      flex-wrap: wrap;
      gap: 20px;
      padding: 20px;
      background: #f7fafc;
      border-top: 1px solid #e2e8f0;
    }

    .summary-item {
      color: #4a5568;
      font-size: 14px;
    }

    /* Responsive */
    @media (max-width: 768px) {
      .task-container {
        padding: 10px;
      }

      .task-header h1 {
        font-size: 2rem;
      }

      .tasks-table {
        font-size: 14px;
      }

      .tasks-table th,
      .tasks-table td {
        padding: 12px 8px;
      }

      .task-summary {
        flex-direction: column;
        gap: 10px;
      }
    }
  `]
})
export class TaskListComponent implements OnInit {
  private taskService = inject(TaskService);
  
  tasks: Task[] = [];
  loadingState: LoadingState = {
    isLoading: false,
    error: null
  };

  ngOnInit(): void {
    this.loadTasks();
  }

  loadTasks(): void {
    this.loadingState = { isLoading: true, error: null };
    
    this.taskService.getTasks().subscribe({
      next: (tasks) => {
        this.tasks = tasks;
        this.loadingState = { isLoading: false, error: null };
      },
      error: (error) => {
        this.loadingState = { isLoading: false, error };
        this.tasks = [];
      }
    });
  }

  trackByTaskId(index: number, task: Task): number {
    return task.id;
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  getStatusClass(status: TaskStatus): string {
    return `status-${status.replace('_', '-')}`;
  }

  getStatusText(status: TaskStatus): string {
    const statusTexts = {
      [TaskStatus.PENDING]: 'Pendiente',
      [TaskStatus.IN_PROGRESS]: 'En Progreso',
      [TaskStatus.COMPLETED]: 'Completada',
      [TaskStatus.CANCELLED]: 'Cancelada'
    };
    return statusTexts[status] || status;
  }

  getTaskCountByStatus(status: string): number {
    return this.tasks.filter(task => task.status === status).length;
  }
}