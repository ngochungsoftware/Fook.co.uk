
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HeaderComponent } from '../header/header.component';
import { FooterComponent } from '../footer/footer.component';

@Component({
  selector: 'app-jobs',
  standalone: true,
  imports: [CommonModule, HeaderComponent, FooterComponent],
  templateUrl: './jobs.component.html',
  styleUrls: ['./jobs.component.css']
})
export class JobsComponent {
  featuredJobs = [
    {
      id: 1,
      title: 'Executive Chef',
      emoji: '👨‍🍳',
      department: 'Kitchen Management',
      location: 'TP. Hồ Chí Minh',
      salary: '$3,000 - $5,000',
      type: 'Full-time',
      featured: true,
      urgentHiring: true,
      description: 'Tìm kiếm Executive Chef tài năng để dẫn dắt đội ngũ bếp chuyên nghiệp',
      requirements: [
        '5+ năm kinh nghiệm làm Executive Chef',
        'Chứng chỉ Culinary Arts từ trường uy tín',
        'Kỹ năng lãnh đạo và quản lý team xuất sắc',
        'Sáng tạo menu và kiểm soát chất lượng'
      ],
      benefits: [
        'Lương cạnh tranh + thưởng hiệu suất',
        'Bảo hiểm sức khỏe cao cấp',
        'Cơ hội đào tạo quốc tế',
        'Phụ cấp ăn uống'
      ]
    },
    {
      id: 2,
      title: 'Pastry Chef',
      emoji: '🧁',
      department: 'Pastry & Desserts',
      location: 'Hà Nội',
      salary: '$1,500 - $2,500',
      type: 'Full-time',
      featured: true,
      urgentHiring: false,
      description: 'Chuyên gia làm bánh ngọt và dessert cho chuỗi nhà hàng cao cấp',
      requirements: [
        '3+ năm kinh nghiệm Pastry Chef',
        'Chuyên môn về bánh Pháp, bánh Ý',
        'Kỹ năng trang trí và presentation',
        'Hiểu biết về dinh dưỡng và allergen'
      ],
      benefits: [
        'Môi trường sáng tạo',
        'Đào tạo kỹ thuật mới',
        'Thưởng theo doanh số',
        'Nghỉ phép có lương'
      ]
    },
    {
      id: 3,
      title: 'Food Photographer',
      emoji: '📸',
      department: 'Marketing & Content',
      location: 'Remote/Hybrid',
      salary: '$1,200 - $2,000',
      type: 'Part-time',
      featured: true,
      urgentHiring: true,
      description: 'Nhiếp ảnh gia chuyên chụp món ăn cho website và mạng xã hội',
      requirements: [
        'Portfolio food photography chuyên nghiệp',
        'Kỹ năng Photoshop, Lightroom',
        'Hiểu biết về food styling',
        'Thiết bị máy ảnh chuyên nghiệp'
      ],
      benefits: [
        'Làm việc linh hoạt',
        'Thiết bị hỗ trợ',
        'Hoa hồng theo project',
        'Mở rộng network'
      ]
    }
  ];

  regularJobs = [
    {
      id: 4,
      title: 'Sous Chef',
      emoji: '👨‍🍳',
      department: 'Kitchen',
      location: 'Đà Nẵng',
      salary: '$1,000 - $1,800',
      type: 'Full-time'
    },
    {
      id: 5,
      title: 'Barista Chuyên Nghiệp',
      emoji: '☕',
      department: 'Beverage',
      location: 'TP.HCM',
      salary: '$600 - $1,000',
      type: 'Full-time'
    },
    {
      id: 6,
      title: 'Food Quality Inspector',
      emoji: '🔍',
      department: 'Quality Control',
      location: 'Toàn quốc',
      salary: '$800 - $1,400',
      type: 'Full-time'
    },
    {
      id: 7,
      title: 'Restaurant Manager',
      emoji: '👔',
      department: 'Management',
      location: 'Hà Nội',
      salary: '$1,200 - $2,200',
      type: 'Full-time'
    },
    {
      id: 8,
      title: 'Food Delivery Coordinator',
      emoji: '🚚',
      department: 'Logistics',
      location: 'TP.HCM',
      salary: '$700 - $1,200',
      type: 'Full-time'
    },
    {
      id: 9,
      title: 'Nutritionist',
      emoji: '🥗',
      department: 'Health & Nutrition',
      location: 'Remote',
      salary: '$900 - $1,600',
      type: 'Part-time'
    }
  ];

  companyStats = [
    { number: '50+', label: 'Nhà hàng', icon: '🏪' },
    { number: '1000+', label: 'Nhân viên', icon: '👥' },
    { number: '15+', label: 'Thành phố', icon: '🌆' },
    { number: '4.8/5', label: 'Đánh giá', icon: '⭐' }
  ];

  applyForJob(jobId: number): void {
    console.log(`Applying for job ID: ${jobId}`);
    // Implement application logic here
  }

  saveJob(jobId: number): void {
    console.log(`Saving job ID: ${jobId}`);
    // Implement save job logic here
  }
}