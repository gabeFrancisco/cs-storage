import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { ServiceOrder } from '../../../../models/ServiceOrder';
import { ServiceOrderService } from '../../../services/service-order.service';
import { Router } from '@angular/router';
import { faPen, faX } from '@fortawesome/free-solid-svg-icons';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-service-order-table',
  standalone: false,
  templateUrl: './service-order-table.component.html',
  styleUrl: './service-order-table.component.css'
})
export class ServiceOrderTableComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);

  faPen = faPen
  faX = faX;

  serviceOrders: ServiceOrder[] = [];

  loading = true;

  constructor(private serviceOrderService: ServiceOrderService, private router: Router) { }

  ngOnInit(): void {
    this.serviceOrderService.triggerUpdate();
    // Release the service event listener when navigating away from this table.
    this.serviceOrderService.refreshList$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
      this.fetchList();
    })
  }

  fetchList() {
    this.serviceOrderService.getServiceOrders().subscribe({
      next: res => {
        this.serviceOrders = res
      }, complete: () => this.loading = false
    })
  }

  newServiceOrder() {
    this.serviceOrderService.setFormMode('create')
    this.serviceOrderService.setServiceOrderId(null)
    this.router.navigate(["ordensDeServico/novo"])
  }

  show(id: number) {
    this.serviceOrderService.setEdit(false)
    this.router.navigate(["ordensDeServico/editar"], {
      queryParams: { id: id }
    })
  }

  update(id: number) {
    // this.serviceOrderService
    // .getCachedServiceOrderById(id)?.subscribe(value => console.log(value?.id))
    this.serviceOrderService.setEdit(true)
    this.router.navigate(["ordensDeServico/editar"], {
      queryParams: { id: id }
    })
  };

  remove(id: number) {
    if (confirm("Tem certeza que deseja remover essa ordem de serviço?")) {
      this.serviceOrderService.removeServiceOrder(id).subscribe(() => {
        this.fetchList()
      });
    }
  }
}
