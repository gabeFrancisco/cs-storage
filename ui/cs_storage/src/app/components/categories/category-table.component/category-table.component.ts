import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { CategoryService } from '../../../services/category.service';
import { Category } from '../../../../models/Category';
import { FormControl } from '@angular/forms';
import { combineLatest, debounceTime, distinctUntilChanged, map, startWith } from 'rxjs';
import { faArrowLeft, faPen, faX } from '@fortawesome/free-solid-svg-icons';
import { Location } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-category-table',
  standalone: false,
  templateUrl: './category-table.component.html',
  styleUrl: './category-table.component.css',
})
export class CategoryTableComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);

  loading = true;
  faBack = faArrowLeft

  categories: Category[] = []

  faPen = faPen
  faX = faX;

  search = new FormControl('')

  constructor(private categoryService: CategoryService, private location: Location) { }

  back() {
    this.location.back();
  }

  ngOnInit(): void {
    this.categoryService.triggerUpdate();
    // Release the shared service listener when leaving the categories page.
    this.categoryService.refreshList$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
      this.fetchList()
    })

    combineLatest([
      this.categoryService.getCategories(),
      this.search.valueChanges.pipe(
        startWith(''),
        debounceTime(500),
        distinctUntilChanged()
      )
    ]).pipe(
      // The search control emits for the lifetime of this component.
      takeUntilDestroyed(this.destroyRef),
      map(([categories, term]) => {
        const searchTerm = (term ?? '').toLowerCase();

        return categories.filter(cat =>
          cat.name.toLowerCase().includes(searchTerm)
        )
      })
    )
      .subscribe(cats => {
        this.categories = cats;
        this.loading = false;
      })
  }

  fetchList() {
    this.categoryService.getCategories().subscribe({
      next: res => this.categories = res,
      complete: () => this.loading = false
    })
  }
  openModal(mode: string, id?: number) {
    this.categoryService.openCategoryModal(mode, id);
  }
  deleteCategory(id: number) {
    if (confirm("Tem certeza que deseja remover essa categoria?")) {
      this.categoryService.removeCategory(id).subscribe(() => this.fetchList());
    }
  }
}
