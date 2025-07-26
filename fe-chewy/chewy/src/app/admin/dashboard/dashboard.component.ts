import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent {
  stats = [
    {
      title: 'Total Products',
      value: '156',
      change: '+12%',
      changeType: 'positive',
      icon: 'fas fa-box',
      color: 'primary'
    },
    {
      title: 'Total Orders',
      value: '1,234',
      change: '+8%',
      changeType: 'positive',
      icon: 'fas fa-shopping-cart',
      color: 'success'
    },
    {
      title: 'Revenue',
      value: '$45,678',
      change: '+15%',
      changeType: 'positive',
      icon: 'fas fa-dollar-sign',
      color: 'warning'
    },
    {
      title: 'Customers',
      value: '892',
      change: '+5%',
      changeType: 'positive',
      icon: 'fas fa-users',
      color: 'info'
    }
  ];

  recentOrders = [
    {
      id: '#ORD-001',
      customer: 'John Doe',
      product: 'Chocolate Cake',
      amount: '$45.00',
      status: 'Delivered',
      date: '2024-01-15'
    },
    {
      id: '#ORD-002',
      customer: 'Jane Smith',
      product: 'Birthday Cake',
      amount: '$65.00',
      status: 'Processing',
      date: '2024-01-14'
    },
    {
      id: '#ORD-003',
      customer: 'Mike Johnson',
      product: 'Wedding Cake',
      amount: '$120.00',
      status: 'Pending',
      date: '2024-01-13'
    }
  ];

  getStatusClass(status: string): string {
    switch (status.toLowerCase()) {
      case 'delivered':
        return 'badge-success';
      case 'processing':
        return 'badge-warning';
      case 'pending':
        return 'badge-info';
      default:
        return 'badge-secondary';
    }
  }
} 