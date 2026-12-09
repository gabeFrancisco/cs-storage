import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { Debt } from '../../../../models/Debt';
import { DebtService } from '../../../services/debt.service';
import { faPen, faX } from '@fortawesome/free-solid-svg-icons';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-debt-table',
  standalone: false,
  templateUrl: './debt-table.component.html',
  styleUrl: './debt-table.component.css'
})
export class DebtTableComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);

  faPen = faPen
  faX = faX;

  debts: Debt[] = [];

  loading = true;

  constructor(private debtService: DebtService) {

  }
  ngOnInit(): void {
    this.debtService.triggerUpdate();
    // Prevent the service event stream from retaining a destroyed table.
    this.debtService.refreshList$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
      this.fetchList();
    })
  }

  fetchList() {
    this.debtService.getDebts().subscribe({
      next: (res) => {
        this.debts = res
      }, complete: () => this.loading = false
    })
  }

  openDebtModal(mode: string, id?: number) {
    this.debtService.openDebtModal(mode, id);
  }

  deleteDebt(id: number) {
    if (confirm("Tem certeza que deseja remover este débito?")) {
      this.debtService.removeDebt(id).subscribe(() => {
        this.fetchList()
      })
    }
  }
}
