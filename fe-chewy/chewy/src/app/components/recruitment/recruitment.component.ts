import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HeaderComponent } from '../header/header.component';
import { FooterComponent } from '../footer/footer.component';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-recruitment',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, HeaderComponent, FooterComponent],
  templateUrl: './recruitment.component.html',
  styleUrl: './recruitment.component.css'
})
export class RecruitmentComponent implements OnInit {
  jobPositions = [
    {
      id: 1,
      title: 'Frontend Developer',
      department: 'Engineering',
      location: 'Ho Chi Minh City',
      type: 'Full-time',
      description: 'We are looking for a skilled Frontend Developer to join our team. You will be responsible for building user interfaces using Angular, React, or Vue.js.',
      requirements: [
        'At least 2 years of experience with modern JavaScript frameworks',
        'Strong knowledge of HTML, CSS, and responsive design',
        'Experience with state management libraries',
        'Understanding of RESTful APIs and asynchronous request handling',
        'Bachelor degree in Computer Science or related field'
      ],
      benefits: [
        'Competitive salary and benefits package',
        'Flexible working hours',
        'Professional development opportunities',
        'Modern office in central location',
        'Health insurance'
      ]
    },
    {
      id: 2,
      title: 'Backend Developer',
      department: 'Engineering',
      location: 'Ha Noi',
      type: 'Full-time',
      description: 'We are seeking a Backend Developer to design and implement server-side applications. You will work with databases, APIs, and server architecture.',
      requirements: [
        'At least 3 years of experience in backend development',
        'Proficiency in Java, Python, or Node.js',
        'Experience with database design and ORM frameworks',
        'Knowledge of microservices architecture',
        'Strong problem-solving skills'
      ],
      benefits: [
        'Competitive salary and benefits package',
        'Flexible working hours',
        'Professional development opportunities',
        'Modern office in central location',
        'Health insurance'
      ]
    },
    {
      id: 3,
      title: 'UX/UI Designer',
      department: 'Design',
      location: 'Ho Chi Minh City',
      type: 'Full-time',
      description: 'We are looking for a creative UX/UI Designer to create amazing user experiences. You will work on designing user interfaces for web and mobile applications.',
      requirements: [
        'At least 2 years of experience in UX/UI design',
        'Proficiency in design tools like Figma, Sketch, or Adobe XD',
        'Understanding of user-centered design principles',
        'Portfolio demonstrating your design skills',
        'Excellent communication skills'
      ],
      benefits: [
        'Competitive salary and benefits package',
        'Flexible working hours',
        'Professional development opportunities',
        'Modern office in central location',
        'Health insurance'
      ]
    },
    {
      id: 4,
      title: 'DevOps Engineer',
      department: 'Operations',
      location: 'Remote',
      type: 'Full-time',
      description: 'We are seeking a DevOps Engineer to help us automate and optimize our infrastructure. You will work on CI/CD pipelines, cloud infrastructure, and monitoring systems.',
      requirements: [
        'At least 3 years of experience in DevOps or SRE roles',
        'Experience with cloud platforms (AWS, Azure, or GCP)',
        'Knowledge of containerization and orchestration (Docker, Kubernetes)',
        'Experience with CI/CD tools (Jenkins, GitLab CI, or GitHub Actions)',
        'Scripting skills in Python, Bash, or similar'
      ],
      benefits: [
        'Competitive salary and benefits package',
        'Flexible working hours',
        'Professional development opportunities',
        'Remote work options',
        'Health insurance'
      ]
    }
  ];

  applicationForm!: FormGroup;
  selectedJob: any = null;
  isSubmitting = false;
  showSuccessMessage = false;
  activeTab = 'openings';

  constructor(
    private fb: FormBuilder,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {
    this.initForm();
  }

  initForm(): void {
    this.applicationForm = this.fb.group({
      fullName: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', [Validators.required, Validators.pattern('^[0-9]{10,11}$')]],
      position: ['', Validators.required],
      experience: ['', Validators.required],
      resume: [null, Validators.required],
      coverLetter: [''],
      agreeToTerms: [false, Validators.requiredTrue]
    });
  }

  selectJob(job: any): void {
    this.selectedJob = job;
    this.applicationForm.patchValue({
      position: job.title
    });
    this.activeTab = 'apply';
    // Scroll to application form
    setTimeout(() => {
      document.getElementById('application-form')?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  }

  onFileChange(event: any): void {
    if (event.target.files.length > 0) {
      const file = event.target.files[0];
      this.applicationForm.patchValue({
        resume: file
      });
    }
  }

  submitApplication(): void {
    if (this.applicationForm.invalid) {
      // Mark all fields as touched to trigger validation messages
      Object.keys(this.applicationForm.controls).forEach(key => {
        const control = this.applicationForm.get(key);
        control?.markAsTouched();
      });
      return;
    }

    this.isSubmitting = true;

    // Simulate API call
    setTimeout(() => {
      this.isSubmitting = false;
      this.showSuccessMessage = true;
      this.toastService.show('Application submitted successfully!', 'success');
      this.applicationForm.reset();
      this.initForm();
      
      // Hide success message after 5 seconds
      setTimeout(() => {
        this.showSuccessMessage = false;
        this.activeTab = 'openings';
      }, 5000);
    }, 1500);
  }

  switchTab(tab: string): void {
    this.activeTab = tab;
  }

  getFormControlError(controlName: string): string {
    const control = this.applicationForm.get(controlName);
    if (control?.touched && control?.invalid) {
      if (control.errors?.['required']) {
        return 'This field is required';
      }
      if (control.errors?.['email']) {
        return 'Please enter a valid email address';
      }
      if (control.errors?.['minlength']) {
        return `Minimum length is ${control.errors?.['minlength'].requiredLength} characters`;
      }
      if (control.errors?.['pattern']) {
        return 'Please enter a valid phone number (10-11 digits)';
      }
      if (controlName === 'agreeToTerms' && control.errors?.['requiredTrue']) {
        return 'You must agree to the terms and conditions';
      }
    }
    return '';
  }
}