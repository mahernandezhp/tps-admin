# Actualización de API: Arquitectura Prestashop Nativa

**ATENCIÓN AGENTE DE BACKOFFICE (ADMIN):** 
La arquitectura del backend ha cambiado. Ya no usamos las tablas nativas de Laravel para los usuarios, sino que **nos hemos conectado directamente a la base de datos de Prestashop (`ps_employee` y las tablas del catálogo).**

## 1. Gestión de Empleados (Backoffice)
El endpoint `/apis/backoffice/users` ahora escribe y lee **directamente** de la tabla de empleados de Prestashop. 
Debes actualizar tus formularios para enviar este JSON exacto:

### Crear / Editar Empleado (`POST` / `PUT /apis/backoffice/users/{id_employee}`)
```json
{
  "firstname": "Juan",
  "lastname": "Perez",
  "email": "juan@todoparasoldar.com.mx",
  "passwd": "contraseña_segura", 
  "id_profile": 1,
  "id_lang": 1,
  "active": 1
}
```
*(Nota: Para actualizar, el campo `passwd` es opcional. El sistema usará automáticamente el Hashing MD5 nativo de Prestashop).*

## 2. Lectura del Catálogo (Backoffice)
Para leer el catálogo histórico y heredado de Prestashop (las >160 tablas originales), usa el endpoint dinámico. El backend agrega automáticamente el prefijo `ps_`.

* **Categorías:** `GET /apis/prestashop/category` (Soporta `?id_parent=0`)
* **Productos:** `GET /apis/prestashop/product` (Soporta `?id_category_default=5`)
* **Paginación:** Todas las tablas dinámicas soportan `?page=1&limit=20`.

*(Los endpoints `/apis/backoffice/products` y `categories` siguen existiendo para el catálogo moderno, pero la data vieja vive en `/apis/prestashop/*`).*
