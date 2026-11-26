// ======================================================
// SERVICIO: product.service.ts  →  habla con la API de Express
// ======================================================
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

// Forma de un producto (los mismos campos del modelo de Mongoose)
export interface Product {
  _id?: string;                 // lo crea MongoDB
  name: string;
  sku: string;
  quantity: number | null;      // null = campo vacío en el formulario
  unitPrice: number | null;
  minStock: number | null;
  total?: number;               // lo calcula el servidor
  status?: 'Agotado' | 'Stock bajo' | 'OK';   // lo calcula el servidor
}

@Injectable({ providedIn: 'root' })
export class ProductService {
  // Ruta relativa: el proxy (proxy.conf.json) la envía a http://localhost:4002
  private apiUrl = 'https://mean-inventario-backend-production.up.railway.app/api/products';

  constructor(private http: HttpClient) {}

  getAll(): Observable<Product[]>         { return this.http.get<Product[]>(this.apiUrl); }
  create(p: Product): Observable<Product> { return this.http.post<Product>(this.apiUrl, p); }
  update(p: Product): Observable<Product> { return this.http.put<Product>(`${this.apiUrl}/${p._id}`, p); }
  remove(id: string): Observable<any>     { return this.http.delete(`${this.apiUrl}/${id}`); }
}
