import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthStore } from '../../core/auth.store';

@Component({
  standalone: true,
  selector: 'app-login',
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html',  
  styleUrl: './login.component.css',
})
export class LoginComponent {
  #auth = inject(AuthStore);

  readonly loading = this.#auth.loading;
  readonly error = this.#auth.error;

  accountNumber = '';
  password = '';    

  submit() {
    this.#auth.login(this.accountNumber, this.password);
  }
}