import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NewsComponent } from '../news/news.component';
import { NewsItem } from '../news/news.component';

@Component({
  selector: 'app-news-section',
  standalone: true,
  imports: [CommonModule, NewsComponent],
  templateUrl: './news-section.component.html',
  styleUrl: './news-section.component.css'
})
export class NewsSectionComponent {
  @Input() newsItems: NewsItem[] = [];
} 