import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TaskService } from '../../services/task.service';
import { Task, TaskStatus, LoadingState } from '../../models/task.interface';

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="container">
      <h1>Lista de Tareas</h1>
      
      <button (click)="loadTasks()" [disabled]="loadingState.isLoading">
        {{ loadingState.isLoading ? 'Cargando...' : 'Actualizar Tareas' }}
      </button>

      <!-- Loading -->
      <div *ngIf="loadingState.isLoading" class="loading">
        <p>Cargando tareas...</p>
      </div>

      <!-- Error -->
      <div *ngIf="loadingState.error" class="error">
        <p>Error: {{ loadingState.error }}</p>
        <button (click)="loadTasks()">Reintentar</button>
      </div>

      <!-- Tasks Table -->
      <div *ngIf="!loadingState.isLoading && !loadingState.error">
        
        <p *ngIf="tasks.length === 0">No hay tareas disponibles</p>

        <table *ngIf="tasks.length > 0" class="tasks-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre</th>
              <th>Fecha Límite</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let task of tasks">
              <td>{{ task.id }}</td>
              <td>{{ task.name }}</td>
              <td>{{ formatDate(task.due_date) }}</td>
              <td>
                <span [class]="'status-' + task.status">
                  {{ getStatusText(task.status) }}
                </span>
              </td>
            </tr>
          </tbody>
        </table>

        <div *ngIf="tasks.length > 0" class="summary">
          <p><strong>Total:</strong> {{ tasks.length }} tareas</p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .container {
      max-width: 800px;
      margin: 20px auto;
      padding: 20px;
      font-family: Arial, sans-serif;
    }

    h1 {
      color: #333;
      margin-bottom: 20px;
    }

    button {
      background-color: #007bff;
      color: white;
      border: none;
      padding: 10px 20px;
      border-radius: 4px;
      cursor: pointer;
      margin-bottom: 20px;
    }

    button:hover {
      background-color: #0056b3;
    }

    button:disabled {
      background-color: #ccc;
      cursor: not-allowed;
    }

    .loading {
      text-align: center;
      padding: 20px;
      color: #666;
    }

    .error {
      background-color: #f8d7da;
      color: #721c24;
      padding: 15px;
      border-radius: 4px;
      margin: 10px 0;
    }

    .error button {
      background-color: #dc3545;
      margin-top: 10px;
    }

    .tasks-table {
      width: 100%;
      border-collapse: collapse;
      margin: 20px 0;
      background-color: white;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }

    .tasks-table th,
    .tasks-table td {
      border: 1px solid #ddd;
      padding: 12px;
      text-align: left;
    }

    .tasks-table th {
      background-color: #f5f5f5;
      font-weight: bold;
    }

    .tasks-table tr:nth-child(even) {
      background-color: #f9f9f9;
    }

    .tasks-table tr:hover {
      background-color: #f0f0f0;
    }

    .status-pending {
      background-color: #fff3cd;
      color: #856404;
      padding: 4px 8px;
      border-radius: 4px;
      font-size: 12px;
    }

    .status-in_progress {
      background-color: #cce5ff;
      color: #004085;
      padding: 4px 8px;
      border-radius: 4px;
      font-size: 12px;
    }

    .status-completed {
      background-color: #d4edda;
      color: #155724;
      padding: 4px 8px;
      border-radius: 4px;
      font-size: 12px;
    }

    .status-cancelled {
      background-color: #f8d7da;
      color: #721c24;
      padding: 4px 8px;
      border-radius: 4px;
      font-size: 12px;
    }

    .summary {
      margin-top: 20px;
      padding: 15px;
      background-color: #e9ecef;
      border-radius: 4px;
    }

    .summary p {
      margin: 0;
      color: #495057;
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
    return date.toLocaleDateString('es-ES');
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
}