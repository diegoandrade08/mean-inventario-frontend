// ======================================================
// COMPONENTE: app.component.ts  →  formulario + resumen + tabla
// ======================================================
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductService, Product } from './product.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],   // *ngIf, *ngFor, pipes y [(ngModel)]
  template: `
  <div class="container mt-4">
    <h2>🛒 MEAN – Inventario</h2>

    <!-- Formulario alta / edición -->
    <form (ngSubmit)="save()" class="row g-2 mb-2">
      <div class="col-md-3"><input class="form-control" [(ngModel)]="form.name" name="name" placeholder="Producto" /></div>
      <div class="col-md-2"><input class="form-control" [(ngModel)]="form.sku" name="sku" placeholder="SKU" /></div>
      <div class="col-md-2"><input type="number" min="0" step="1" class="form-control" [(ngModel)]="form.quantity" name="quantity" placeholder="Cantidad" /></div>
      <div class="col-md-2"><input type="number" min="0" step="100" class="form-control" [(ngModel)]="form.unitPrice" name="unitPrice" placeholder="Precio unitario" /></div>
      <div class="col-md-1"><input type="number" min="0" step="1" class="form-control" [(ngModel)]="form.minStock" name="minStock" placeholder="Mín." title="Stock mínimo" /></div>
      <div class="col-md-2 d-grid"><button class="btn btn-primary">{{ editMode ? 'Actualizar' : 'Agregar' }}</button></div>
    </form>
    <button *ngIf="editMode" class="btn btn-link btn-sm p-0 mb-2" (click)="reset()">Cancelar edición</button>

    <!-- Vista previa (se calcula en el navegador; NO se guarda) -->
    <div class="mb-3" *ngIf="form.quantity !== null && form.unitPrice !== null">
      <small class="text-muted">
        Vista previa: total {{ previewTotal() | currency:'COP':'symbol-narrow':'1.0-0' }} – {{ previewStatus() }}
      </small>
    </div>

    <!-- Mensaje de error que envía la API (400, 409, …) -->
    <div *ngIf="error" class="alert alert-warning">{{ error }}</div>

    <!-- Resumen del inventario -->
    <div class="row g-2 mb-3">
      <div class="col-4"><div class="card card-body py-2"><small class="text-muted">Productos</small><b class="fs-4">{{ products.length }}</b></div></div>
      <div class="col-4"><div class="card card-body py-2"><small class="text-muted">Valor del inventario</small><b class="fs-4">{{ inventoryValue() | currency:'COP':'symbol-narrow':'1.0-0' }}</b></div></div>
      <div class="col-4"><div class="card card-body py-2"><small class="text-muted">Por reponer</small><b class="fs-4 text-danger">{{ toRestock() }}</b></div></div>
    </div>

    <!-- Tabla -->
    <table class="table table-striped align-middle">
      <thead>
        <tr><th>Producto</th><th>SKU</th><th>Cant.</th><th>Precio</th><th>Total</th><th>Estado</th><th style="width:170px">Acciones</th></tr>
      </thead>
      <tbody>
        <tr *ngFor="let p of products">
          <td>{{ p.name }}</td>
          <td><code>{{ p.sku }}</code></td>
          <td>{{ p.quantity }} <small class="text-muted">/ mín. {{ p.minStock }}</small></td>
          <td>{{ p.unitPrice | currency:'COP':'symbol-narrow':'1.0-0' }}</td>
          <td><b>{{ p.total | currency:'COP':'symbol-narrow':'1.0-0' }}</b></td>
          <td><span [ngClass]="badgeOf(p.status)">{{ p.status }}</span></td>
          <td>
            <button class="btn btn-warning btn-sm me-2" (click)="edit(p)">Editar</button>
            <button class="btn btn-danger btn-sm" (click)="del(p)">Eliminar</button>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
  `,
  styles: [`
    .badge { font-size: .85rem; }
    .badge.ok { background: #198754; }
    .badge.bajo { background: #fd7e14; }
    .badge.agotado { background: #dc3545; }
  `]
})
export class AppComponent implements OnInit {
  products: Product[] = [];     // lo que muestra la tabla
  form: Product = this.empty(); // lo que está en el formulario
  editMode = false;             // ¿estamos editando un producto?
  error = '';                   // mensaje de error de la API

  constructor(private api: ProductService) {}

  ngOnInit() { this.load(); }   // al abrir la página, cargar la lista

  // GET: trae los productos
  load() {
    this.api.getAll().subscribe({
      next: data => this.products = data,
      error: e => this.error = e?.error?.error || 'No se pudo cargar el inventario'
    });
  }

  // POST o PUT según el modo
  save() {
    this.error = '';
    const op$ = this.editMode && this.form._id
      ? this.api.update(this.form)
      : this.api.create(this.form);

    op$.subscribe({
      next: () => { this.load(); this.reset(); },
      error: e => this.error = e?.error?.error || 'Error al guardar'
    });
  }

  // Copia el producto al formulario (copia, para no tocar la fila mientras se escribe)
  edit(p: Product) {
    this.form = { ...p };
    this.editMode = true;
    this.error = '';
  }

  // DELETE con confirmación
  del(p: Product) {
    if (!p._id || !confirm(`¿Eliminar "${p.name}"?`)) return;
    this.api.remove(p._id).subscribe({
      next: () => this.load(),
      error: e => this.error = e?.error?.error || 'Error al eliminar'
    });
  }

  reset() { this.form = this.empty(); this.editMode = false; }

  empty(): Product { return { name: '', sku: '', quantity: null, unitPrice: null, minStock: 5 }; }

  // ---------- Vista previa (misma regla del servidor, solo para mostrar) ----------
  previewTotal(): number {
    const cantidad = Number(this.form.quantity) || 0;   // si el campo está vacío → 0
    const precio   = Number(this.form.unitPrice) || 0;
    return Math.round(cantidad * precio);
  }

  previewStatus(): string {
    const cantidad = Number(this.form.quantity) || 0;
    const minimo   = Number(this.form.minStock) || 0;
    if (cantidad === 0) return 'Agotado';
    if (cantidad <= minimo) return 'Stock bajo';
    return 'OK';
  }

  // ---------- Resumen ----------
  inventoryValue(): number { return this.products.reduce((suma, p) => suma + (p.total || 0), 0); }
  toRestock(): number { return this.products.filter(p => p.status !== 'OK').length; }

  // Clase del badge según el estado
  badgeOf(status?: string) {
    if (status === 'Agotado') return 'badge agotado';
    if (status === 'Stock bajo') return 'badge bajo';
    return 'badge ok';
  }
}
