import { Component, computed, effect, inject, signal, untracked } from '@angular/core';
import { ReadingsStore } from './readings.store';
import { CommonModule, formatDate } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ReadingsMetersStore } from './readings-meters.store';
import { ReadingsChartComponent } from './readings-chart/readings-chart.component';
import { ReadingsMeter } from './readings.model';
import { ALL_METERS, isSameMonth } from '../../shared/date.util';

@Component({
  selector: 'app-readings',
  imports: [CommonModule, FormsModule, ReadingsChartComponent],
  templateUrl: './readings.component.html',
  styleUrl: './readings.component.css',
})
export class ReadingsComponent {
  #store = inject(ReadingsStore);
  #readingsMeters = inject(ReadingsMetersStore);

  readonly ALL_METERS = ALL_METERS;
  private readonly today = new Date();
  readonly currentMonthTitle = formatDate(this.today, 'LLLL yyyy', 'ru-RU');

  // значения фильтров из стора
  readonly selectedMeterId = this.#store.meterId;
  readonly fromMonth = this.#store.fromMonth;
  readonly toMonth = this.#store.toMonth;

  // данные для UI
  readonly meters = this.#readingsMeters.meters;
  readonly readings = this.#store.readings;  
  readonly loading = this.#store.loading;
  readonly error = this.#store.error;
  readonly lastReadings = this.#store.lastReadings;

  // значения новых показаний по каждому счётчику
  readonly inputValues = signal<Record<string, number | null>>({});

  // показываем блок передачи показаний, если хотя бы по одному счётчик разрешено
  readonly canSubmitReadings = computed(() => {
    const meters = this.meters();
    if (!meters || meters.length === 0) return false;
    return meters.some(m => this.canSubmitMeter(m));
  });

  // рассчитываем предварительный расход при вводе новых показаний
  readonly consumptionByMeter = computed(() => {
    const result: Record<string, number | null> = {};

    const values = this.inputValues();
    const last = this.lastReadings();

    for (const meterId in values) {
      const current = values[meterId];

      if (current == null) {
        result[meterId] = null;
        continue;
      }

      const prev = last[meterId];
      const base = prev ? prev.readingValue : 0;

      const diff = current - base;

      if (diff < 0) {
        result[meterId] = null;
        continue;
      }

      result[meterId] = Math.round(diff * 100) / 100;
    }

    return result;
  });

  constructor() {
    // реагируем на изменение списка счётчиков
    effect(() => {
      const list = this.meters();
      if (!list || list.length === 0) return;

      // если счётчик один — выбираем его автоматически
      if (list.length === 1 && this.selectedMeterId() === ALL_METERS) {
        untracked(() => this.#store.setMeter(list[0].id));
      }

      // грузим последние показания по каждому счётчику
      for (const m of list) {
        this.#store.loadLastReading(m.id);
      }
    });
  }

  ngOnInit() {
    this.#store.loadReadings();
  }  

  // ввод значения показания
  onInput(meterId: string, value: string) {
    this.inputValues.update(v => ({
      ...v,
      [meterId]: value ? Number(value) : null
    }));
  }

  // отправка показания
  async submitReading(meterId: string) {
    if (!this.canSubmitValue(meterId)) return;

    const value = this.inputValues()[meterId]!;

    // отправляем    
    try {
      await this.#store.createReading({
        meterId,
        readingValue: value,
        readingDate: this.today
      });

      this.inputValues.update(v => ({
        ...v,
        [meterId]: null
      }));
    } catch {
      // TODO: toast
    }
  }  

  // --- фильтры
  onMeterChange(value: string) {
    this.#store.setMeter(value);
  }

  onFromChange(value: string) {
    this.#store.setPeriod(value, this.toMonth());
  }

  onToChange(value: string) {
    this.#store.setPeriod(this.fromMonth(), value);
  }

  // --- Правила подачи показаний

  // можно ли сейчас передавать показания по счётчику
  canSubmitMeter(meter: ReadingsMeter): boolean {
    const day = this.today.getDate();

    // открыт ли период для подачи
    if (day < meter.startDay || day > meter.endDay) {
      return false;
    }

    const last = this.lastReadings()[meter.id];

    // уже сдавали в этом месяце
    if (last && isSameMonth(new Date(last.readingDate), this.today)) {
      return false;
    }

    return true;
  }

  // корректно ли введённое показание
  canSubmitValue(meterId: string): boolean {
    const value = this.inputValues()[meterId];
    if (value == null) return false;

    const last = this.lastReadings()[meterId];

    // если нет предыдущих показаний, то любое ненулевое значение
    if (!last) {
      return value > 0;
    }

    // есть предыдущее не меньше последнего
    return value >= last.readingValue;
  }
}