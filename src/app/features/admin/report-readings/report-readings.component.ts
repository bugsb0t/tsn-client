import { Component, computed, inject } from '@angular/core';
import { ReportReadingsStore } from './report-readings.store';
import { UsersStore } from '../users/users.store';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-report-readings',
  imports: [CommonModule, FormsModule],
  templateUrl: './report-readings.component.html',
  styleUrl: './report-readings.component.css',
})
export class ReportReadingsComponent {
  #store = inject(ReportReadingsStore);
  #usersStore = inject(UsersStore);

  readonly month = this.#store.month;
  readonly userId = this.#store.userId;
  readonly reportReadings = this.#store.reportReadings;
  readonly loading = this.#store.loading;
  readonly error = this.#store.error;

  readonly users = this.#usersStore.users;
  readonly usersLoading = this.#usersStore.loading;

  // Для UI
  readonly selectedUserId = computed(() => this.userId() ?? '');
  readonly sortedUsers = computed(() =>
    [...this.users()].sort((a, b) =>
      Number(b.isActive) - Number(a.isActive)
    )
  );  

  ngOnInit() {
    this.#usersStore.loadUsers();
    this.#store.loadReportReadings();
  }

  setMonth(month: string) {
    this.#store.setMonth(month);
  }

  setUser(userId: string | null) {
    this.#store.setUser(userId);
  }

  setUserFromSelect(value: string) {
    this.setUser(value === '' ? null : value);
  }

  exportCsv() {
    const rows = this.reportReadings();

    if (!rows.length) return;

    const header = [
      'Лицевой счёт',
      'ФИО',
      'Услуга',
      'Счётчик',
      'Дата показания',
      'Показание',
      'Дата передачи'
    ];

    const csvRows = [
      header.join(';'),
      ...rows.map(r => [
        r.accountNumber,
        r.fullName,
        r.serviceType,
        r.serialNumber ?? '',
        this.formatDate(r.readingDate),
        r.readingValue.toString().replace('.', ','),
        this.formatDate(r.createdAt)
      ].join(';'))
    ];

    const csv = '\uFEFF' + csvRows.join('\n'); // BOM для Excel
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');

    a.href = url;
    a.download = this.buildFileName();
    a.click();

    URL.revokeObjectURL(url);
  }

  private formatDate(value: string): string {
    const d = new Date(value);
    return d.toLocaleDateString('ru-RU');
  }

  private buildFileName(): string {
    const user = this.selectedUserId()
      ? this.users().find(u => u.id === this.selectedUserId())
      : null;

    const userPart = user
      ? `${user.accountNumber}`
      : 'all';

    return `report-readings_${this.month()}_${userPart}.csv`;
  }
}
