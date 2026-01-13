import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { UsersStore } from './users.store';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AdminUser, ModalMode } from './users.model';
import { generatePassword } from './users.utils';

@Component({
  selector: 'app-admin-users',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './users.component.html',
  styleUrl: './users.component.css',
})
export class UsersComponent {
  #store = inject(UsersStore);
  #fb = inject(FormBuilder);

  readonly users = this.#store.users;
  readonly loading = this.#store.loading;
  readonly error = this.#store.error;

  modalMode = signal<ModalMode>(null);
  editingUser = signal<AdminUser | null>(null);
  showPassword = false;

  form = this.#fb.nonNullable.group({
    accountNumber: ['',
      [
        Validators.required,
        Validators.pattern(/^\d{4}$/)
      ]
    ],
    password: [''],
    fullName: ['',
      [
        Validators.required,
        Validators.minLength(2)
      ]
    ],
    address: ['',
      [
        Validators.required,
        Validators.minLength(10)
      ]
    ],
    email: [''],
    phone: [''],
    isActive: [true]
  });

  ngOnInit(): void {
    this.#store.loadUsers();
  }

  togglePassword() {
    this.showPassword = !this.showPassword;
  }  

  openCreate() {
    this.form.reset({
      accountNumber: '',
      password: generatePassword(6),
      fullName: '',
      address: '',
      email: '',
      phone: '',
      isActive: true
    });

    this.form.get('accountNumber')!.enable();
    this.form.get('password')!.setValidators(Validators.required);
    this.form.get('password')!.updateValueAndValidity();

    this.modalMode.set('create');
  }
  
  openEdit(u: AdminUser) {
    if (u.isAdmin) return; // на всякий

    this.form.reset({
      accountNumber: u.accountNumber,
      password: '',
      fullName: u.fullName,
      address: u.address,
      email: u.email ?? '',
      phone: u.phone ?? '',
      isActive: u.isActive
    });

    this.form.get('accountNumber')!.disable();
    this.form.get('password')!.clearValidators();
    this.form.get('password')!.updateValueAndValidity();

    this.editingUser.set(u);
    this.modalMode.set('edit');
  }

  save() {
    if (this.form.invalid) return;

    const emailRaw = this.form.value.email;
    const phoneRaw = this.form.value.phone;    

    if (this.modalMode() === 'create') {
      // соберём лицевой счёт
      const raw = this.form.value.accountNumber!.trim();
      const normalized = raw.toUpperCase();
      const accountNumber = normalized.startsWith('LS')
        ? normalized
        : `LS${normalized}`;

      this.#store.createUser({
        accountNumber,
        password: this.form.value.password!,
        fullName: this.form.value.fullName!,

        email: emailRaw && emailRaw.trim() !== ''
          ? emailRaw.trim()
          : null,
        phone: phoneRaw && phoneRaw.trim() !== ''
          ? phoneRaw.trim()
          : null,
        address: this.form.value.address!
      });
    }

    if (this.modalMode() === 'edit') {
      const user = this.editingUser();
      if (!user) return;

      this.#store.updateUser(user.id, {
        fullName: this.form.value.fullName!,
        email: emailRaw && emailRaw.trim() !== ''
          ? emailRaw.trim()
          : null,
        phone: phoneRaw && phoneRaw.trim() !== ''
          ? phoneRaw.trim()
          : null,
        address: this.form.value.address!,
        isActive: this.form.value.isActive!
      });
    }

    this.closeModal();
  }

  closeModal() {
    this.modalMode.set(null);
    this.editingUser.set(null);
  }  
}
