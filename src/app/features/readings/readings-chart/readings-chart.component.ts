import { AfterViewInit, Component, ElementRef, Input, OnChanges, ViewChild } from '@angular/core';
import { Reading } from '../readings.model';

declare const google: any;

@Component({
  selector: 'app-readings-chart',
  imports: [],
  templateUrl: './readings-chart.component.html',
  styleUrl: './readings-chart.component.css',
})
export class ReadingsChartComponent implements AfterViewInit, OnChanges {

  @Input() readings: Reading[] = [];

  @ViewChild('container', { static: true })
  container!: ElementRef<HTMLDivElement>;

  private chart: any;
  private googleLoaded = false;

  //lifecycle

  ngAfterViewInit(): void {
    google.charts.load('current', {
      packages: ['corechart'],
      language: 'ru'
    });

    google.charts.setOnLoadCallback(() => {
      this.googleLoaded = true;
      this.draw();
    });
  }

  ngOnChanges(): void {
    if (this.googleLoaded) {
      this.draw();
    }
  }

  // draw

  private draw(): void {
    const prepared = this.prepareData();
    if (!prepared) return;

    const { data, ticks, meters } = prepared;

    this.chart = new google.visualization.ColumnChart(
      this.container.nativeElement
    );

    this.chart.draw(data, {
      width: '100%',
      height: 360,

      backgroundColor: 'transparent',

      chartArea: {        
        top: 30
      },

      legend: {
        position: 'bottom'  
      },

      hAxis: {
        title: 'Месяц',
        ticks
      },

      vAxis: {
        title: 'Расход',
        viewWindowMode: 'explicit',
        viewWindow: { min: 0 }
      },

      series: this.buildSeries(meters)
    });
  }

  // data

  private prepareData():
    | {
        data: any;
        ticks: { v: Date; f: string }[];
        meters: Map<
          string,
          {
            serviceType: string;
            values: Map<string, number>;
          }
        >;
      }
    | null {

    const rows = this.readings.filter(
      r => r.consumption != null && r.consumption >= 0
    );

    if (!rows.length) return null;

    const meters = new Map<
      string,
      {
        serviceType: string;
        values: Map<string, number>;
      }
    >();

    for (const r of rows) {
      const monthKey = r.readingDate.slice(0, 7); // YYYY-MM

      if (!meters.has(r.meterId)) {
        meters.set(r.meterId, {
          serviceType: r.serviceType,
          values: new Map()
        });
      }

      meters.get(r.meterId)!.values.set(monthKey, r.consumption!);
    }

    const months = Array.from(
      new Set(rows.map(r => r.readingDate.slice(0, 7)))
    ).sort();

    const data = new google.visualization.DataTable();
    data.addColumn('date', 'Месяц');

    for (const [meterId, meter] of meters) {
      const label = this.buildLabel(
        meter.serviceType,
        rows.find(r => r.meterId === meterId)!.serialNumber
      );
      data.addColumn('number', label);
    }

    data.addRows(
      months.map(m => {
        const date = new Date(`${m}-01`);
        return [
          date,
          ...Array.from(meters.values()).map(meter =>
            meter.values.get(m) ?? null
          )
        ];
      })
    );

    const ticks = months.map(m => {
      const d = new Date(`${m}-01`);
      return { v: d, f: this.formatMonth(d) };
    });

    return { data, ticks, meters };
  }

  // series

  private buildSeries(
    meters: Map<string, { serviceType: string }>
  ): any {
    const series: any = {};
    let index = 0;

    for (const meter of meters.values()) {
      series[index++] = {
        color: this.getServiceMeta(meter.serviceType).color
      };
    }

    return series;
  }

  // helpers

  private getServiceMeta(type: string): {
    label: string;
    color: string;
  } {
    const t = type.toLowerCase();

    if (t.includes('холод')) {
      return { label: 'Холодная вода', color: '#1f77b4' };
    }

    if (t.includes('горяч')) {
      return { label: 'Горячая вода', color: '#d62728' };
    }

    return { label: type, color: '#999' };
  }

  private buildLabel(type: string, serial: string): string {
    const meta = this.getServiceMeta(type);
    return `${meta.label} (${serial})`;
  }

  private formatMonth(date: Date): string {
    const text = date.toLocaleDateString('ru-RU', {
      month: 'long',
      year: 'numeric'
    });
    return text.charAt(0).toUpperCase() + text.slice(1);
  }
}