import { Component, inject } from '@angular/core';
import { AuthStore } from '../../core/auth.store';

@Component({
  selector: 'app-home',
  imports: [],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent {
  #auth = inject(AuthStore);

  readonly user = this.#auth.user;
  readonly isAdmin = this.user()!.isAdmin;
}
