import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, NavigationEnd } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './admin.component.html',
  styleUrls: ['./admin.component.css']
})
export class AdminComponent implements OnInit {
  sidebarCollapsed = false;
  currentPageTitle = 'Dashboard';
  
  currentUser = {
    name: 'Admin User',
    role: 'Administrator',
    avatar: 'assets/images/food-logo.png'
  };

  menuItems = [
    {
      title: 'Dashboard',
      icon: 'fas fa-tachometer-alt',
      link: '/admin',
      active: true
    },
    {
      title: 'Products',
      icon: 'fas fa-box',
      link: '/admin/products',
      active: false
    },
    {
      title: 'Categories',
      icon: 'fas fa-tags',
      link: '/admin/categories',
      active: false
    },
    {
      title: 'Orders',
      icon: 'fas fa-shopping-cart',
      link: '/admin/orders',
      active: false
    },
    {
      title: 'Users',
      icon: 'fas fa-users',
      link: '/admin/users',
      active: false
    },
    {
      title: 'Analytics',
      icon: 'fas fa-chart-bar',
      link: '/admin/analytics',
      active: false
    },
    {
      title: 'Settings',
      icon: 'fas fa-cog',
      link: '/admin/settings',
      active: false
    }
  ];

  constructor(private router: Router) { }

  ngOnInit(): void {
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: NavigationEnd) => {
      this.updatePageTitle(event.url);
      this.updateActiveMenu(event.url);
    });
  }

  updatePageTitle(url: string): void {
    switch (url) {
      case '/admin':
        this.currentPageTitle = 'Dashboard';
        break;
      case '/admin/products':
        this.currentPageTitle = 'Products Management';
        break;
      case '/admin/categories':
        this.currentPageTitle = 'Categories Management';
        break;
      case '/admin/orders':
        this.currentPageTitle = 'Orders Management';
        break;
      case '/admin/users':
        this.currentPageTitle = 'Users Management';
        break;
      case '/admin/analytics':
        this.currentPageTitle = 'Analytics';
        break;
      case '/admin/settings':
        this.currentPageTitle = 'Settings';
        break;
      default:
        this.currentPageTitle = 'Dashboard';
    }
  }

  updateActiveMenu(url: string): void {
    this.menuItems.forEach(item => {
      item.active = item.link === url;
    });
  }

  toggleSidebar(): void {
    this.sidebarCollapsed = !this.sidebarCollapsed;
  }

  setActiveMenu(index: number): void {
    this.menuItems.forEach((item, i) => {
      item.active = i === index;
    });
  }
} 