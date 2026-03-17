import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface Personnel {
  id: string;
  name: string;
  rank: string;
  role: string;
  status: 'available' | 'busy' | 'on-leave' | 'deployed';
  department: string;
}

@Component({
  selector: 'app-personnel',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './personnel.component.html',
  styleUrls: ['./personnel.component.scss']
})
export class PersonnelComponent {
  searchQuery = signal('');
  selectedStatus = signal<string | null>(null);

  // Mock data for staff
  staff = signal<Personnel[]>([
    { id: 'S-001', name: 'أحمد بن صالح', rank: 'مدير', role: 'مدير المكتب', status: 'available', department: 'الإدارة العامة' },
    { id: 'S-002', name: 'طارق المنجي', rank: 'نائب مدير', role: 'مسؤول العمليات', status: 'busy', department: 'العمليات' },
    { id: 'S-003', name: 'ياسين العياري', rank: 'رئيس قسم', role: 'مدعي عام', status: 'available', department: 'القضاء' },
    { id: 'S-004', name: 'سليم بن مصطفى', rank: 'مستشار أول', role: 'مستشار قانوني', status: 'on-leave', department: 'الشؤون القانونية' },
    { id: 'S-005', name: 'عمر الطرابلسي', rank: 'مستشار', role: 'محقق', status: 'deployed', department: 'التحقيقات' },
    { id: 'S-006', name: 'خالد الفرجاني', rank: 'محلل', role: 'مسؤول إداري', status: 'available', department: 'الإدارة' },
    { id: 'S-007', name: 'وليد الجلاصي', rank: 'مساعد إداري', role: 'مساعد أمني', status: 'busy', department: 'الأمن' },
    { id: 'S-008', name: 'علي المبروك', rank: 'كاتب', role: 'كاتب جلسة', status: 'available', department: 'القضاء' }
  ]);

  statusOptions = [
    { value: 'available', label: 'متاح', icon: '🟢' },
    { value: 'busy', label: 'مشغول', icon: '🔴' },
    { value: 'on-leave', label: 'في إجازة', icon: '🟡' },
    { value: 'deployed', label: 'في مهمة ميدانية', icon: '🟣' }
  ];

  filteredStaff = computed(() => {
    let filtered = this.staff();
    const query = this.searchQuery().toLowerCase().trim();
    const statusFilter = this.selectedStatus();

    if (statusFilter) {
      filtered = filtered.filter(p => p.status === statusFilter);
    }

    if (query) {
      filtered = filtered.filter(p =>
        p.name.toLowerCase().includes(query) ||
        p.rank.toLowerCase().includes(query) ||
        p.role.toLowerCase().includes(query) ||
        p.id.toLowerCase().includes(query)
      );
    }

    return filtered;
  });

  setStatus(status: string | null) {
    this.selectedStatus.set(status);
  }

  getStatusLabel(status: string): string {
    return this.statusOptions.find(opt => opt.value === status)?.label || status;
  }
}
