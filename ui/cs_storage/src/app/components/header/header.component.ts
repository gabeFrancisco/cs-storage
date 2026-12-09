import { Component, DestroyRef, inject } from '@angular/core';
import { CashRegisterService } from '../../services/cash-register.service';
import { DayAndMonthData } from '../../../models/ValueObjects/DayAndMonthData';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-header',
  standalone: false,
  templateUrl: './header.component.html',
  styleUrl: './header.component.css'
})
export class HeaderComponent {
  private readonly destroyRef = inject(DestroyRef);

  cashRegisterValues!: DayAndMonthData;
  debtValues!: DayAndMonthData;


  constructor(private cashRegisterService: CashRegisterService) {
    this.cashRegisterService.triggerUpdate();
    // Header refreshes are driven by a long-lived service stream.
    this.cashRegisterService.refreshList$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
      this.fetchData();
    })

  }


  fetchData() {
    this.cashRegisterService.getDayAndMonthValueData()
      .subscribe((res) => this.cashRegisterValues = res)

  }
}
