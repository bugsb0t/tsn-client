import { Component, computed, effect, inject, signal } from '@angular/core';
import { MetersStore } from './meters.store';
import { Meter, ModalMode } from './meters.model';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { UsersStore } from '../users/users.store';
import { map, startWith } from 'rxjs';
import { toSignal } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-admin-meters',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './meters.component.html',
  styleUrl: './meters.component.css',
})
export class MetersComponent {
  #store = inject(MetersStore);
  #users = inject(UsersStore);
  #fb = inject(FormBuilder);

  readonly meters = this.#store.meters;
  readonly loading = this.#store.loading;
  readonly error = this.#store.error;
  readonly serviceTypes = this.#store.serviceTypes;
  readonly users = this.#users.users;
  
  modalMode = signal<ModalMode>(null);
  editingMeter = signal<Meter | null>(null);

  form = this.#fb.nonNullable.group({
    userId: ['', Validators.required],
    serviceTypeId: ['', Validators.required],
    serialNumber: [''],
    installationDate: ['', Validators.required],
    nextVerificationDate: [''],
    active: [true],
  });

  // Делаем сигналами выбранное значение пользователя и услуги
  readonly selectedUserId = toSignal<string>(
    this.form.controls.userId.valueChanges.pipe(
      startWith(''),
      map(v => v ?? '')
    )
  );
  readonly selectedServiceTypeId = toSignal<string>(
    this.form.controls.serviceTypeId.valueChanges.pipe(
      startWith(''),
      map(v => v ?? '')
    )
  );  

  // Выведем только пользователей кому можно ещё добавить новый счётчик
  readonly availableUsers = computed(() => {
    const users = this.users();
    const meters = this.meters();
    const serviceTypes = this.serviceTypes();

    return users.filter(u => {
      if (!u.isActive) return false;

      const activeMetersForUser = meters.filter(
        m => m.userId === u.id && m.active
      );

      // какие услуги уже заняты
      const usedServiceNames = new Set(
        activeMetersForUser.map(m =>
          m.serviceType.trim().toLowerCase()
        )
      );

      // есть ли хотя бы одна свободная услуга
      return serviceTypes.some(
        s => !usedServiceNames.has(s.name.trim().toLowerCase())
      );
    });
  });
  
  // оставим только доступные счётчики выбранного пользователя
  readonly availableServiceTypes = computed(() => {
    if (this.modalMode() !== 'create') {
      return this.serviceTypes();
    }

    const userId = this.selectedUserId();
    if (!userId) {
      return this.serviceTypes();
    }

    const activeMeters = this.meters().filter(
      m => m.userId === userId && m.active
    );

    const usedServiceNames = new Set(
      activeMeters.map(m => m.serviceType)
    );

    return this.serviceTypes().filter(
      s => !usedServiceNames.has(s.name)
    );
  });  

  constructor () {
    // вероятнее всего услуга будет только одна, поэтому выбираем её для ускорения выбора
    effect(() => {
      const mode = this.modalMode();
      const types = this.serviceTypes();      

      if (
        mode === 'create' &&
        types.length === 1 &&
        !this.form.value.serviceTypeId
      ) {
        this.form.patchValue({
          serviceTypeId: types[0].id
        });
      }
    });

    // эффект для сброса выбранной услуги, если выбран пользователь у которого есть уже эта услуга
    effect(() => {
      if (this.modalMode() !== 'create') return;

      const selectedServiceId = this.selectedServiceTypeId();
      if (!selectedServiceId) return;

      const available = this.availableServiceTypes();
      const stillExists = available.some(
        s => s.id === selectedServiceId
      );

      if (!stillExists) {
        this.form.patchValue(
          { serviceTypeId: '' },
          { emitEvent: false }
        );
      }
    });    
  }

  ngOnInit(): void {
    this.#store.loadMeters();
    this.#store.loadServiceTypes();
    this.#users.loadUsers();
  }

  openCreate() {
    this.form.reset({
      userId: '',
      serviceTypeId: '',      
      serialNumber: '',
      installationDate: '',
      nextVerificationDate: '',
      active: true,
    });

    this.modalMode.set('create');
  }

  openEdit(m: Meter) {
    this.form.reset({
      userId: m.userId,
      serviceTypeId: m.serviceTypeId,      
      serialNumber: m.serialNumber ?? '',
      installationDate: m.installationDate.slice(0, 10),
      nextVerificationDate: m.nextVerificationDate
        ? m.nextVerificationDate.slice(0, 10)
        : '',
      active: m.active,
    });

    this.editingMeter.set(m);
    this.modalMode.set('edit');
  }

  save() {
    if (this.form.invalid) return;

    if (this.modalMode() === 'create') {
      this.#store.createMeter({
        userId: this.form.value.userId!,
        serviceTypeId: this.form.value.serviceTypeId!,
        serialNumber: this.form.value.serialNumber!,
        installationDate: this.form.value.installationDate!,
        nextVerificationDate:
          this.form.value.nextVerificationDate || undefined,
      });
    }    

    if (this.modalMode() === 'edit') {
      const meter = this.editingMeter();
      if (!meter) return;

      this.#store.updateMeter(meter.id, {
        serialNumber: this.form.value.serialNumber || undefined,
        installationDate: this.form.value.installationDate!,
        nextVerificationDate:
          this.form.value.nextVerificationDate || undefined,
        active: this.form.value.active!,
      });
    }

    this.closeModal();
  }

  closeModal() {
    this.modalMode.set(null);
    this.editingMeter.set(null);
  }
}
