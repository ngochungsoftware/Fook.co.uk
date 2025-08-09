import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';
import { ToastService, ToastMessage } from '../../services/toast.service';


@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './toast.component.html',
  styleUrl: './toast.component.css'
})
export class ToastComponent implements OnInit, OnDestroy {
  toasts: ToastMessage[] = [];
  private subscription: Subscription = new Subscription();

  constructor(private toastService: ToastService) { }

  ngOnInit(): void {
    this.subscription = this.toastService.getToasts().subscribe(toasts => {
      this.toasts = toasts;
    });
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  removeToast(id: string): void {
    this.toastService.remove(id);
  }

  // getToastIcon(type: string): string {
  //   switch (type) {
  //     case 'success':
  //       return '✅';
  //     case 'error':
  //       return '❌';
  //     case 'warning':
  //       return '⚠️';
  //     case 'info':
  //       return 'ℹ️';
  //     default:
  //       return 'ℹ️';
  //   }
  // }


  getToastIcon(type: string): string {
    switch (type) {
      case 'success':
        return '<i class="fa-solid fa-circle-check"></i>';
      case 'error':
        return '<i class="fa-solid fa-circle-xmark"></i>';
      case 'warning':
        return '<i class="fa-solid fa-triangle-exclamation"></i>';
      case 'info':
        return '<i class="fa-solid fa-circle-info"></i>';
      default:
        return '<i class="fa-solid fa-circle-info"></i>';
    }
  }

  getToastClass(type: string): string {
    return `toast-${type}`;
  }
} 