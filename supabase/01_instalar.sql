-- KYMBAYA. Ejecutar en el SQL Editor del proyecto Supabase.
-- Crea la base inicial. Volver a ejecutar este archivo conserva los registros.
begin;
create table if not exists public.kymbaya_admin_state (
  id smallint primary key check (id = 1),
  revision integer not null default 0 check (revision >= 0),
  state jsonb not null check (jsonb_typeof(state) = 'object')
);
alter table public.kymbaya_admin_state enable row level security;
revoke all privileges on table public.kymbaya_admin_state from public, anon, authenticated;
grant select, insert, update on table public.kymbaya_admin_state to service_role;
insert into public.kymbaya_admin_state (id, revision, state)
values (1, 0, $kymbaya_1e118d192fba43eb9c4056d8ab9b523e${
  "revision": 0,
  "customers": [],
  "sales": [],
  "expenses": [],
  "products": [
    {
      "id": "ref-LIM01",
      "sku": "LIM01",
      "name": "Kit manual de cepillos para juntas y rieles con microfibra",
      "category": "Limpieza y mantenimiento",
      "stock": "",
      "cost": "",
      "price": "",
      "source": "Informe KYMBAYA PRODUCT INTELLIGENCE",
      "notes": "Referencia de investigación comercial. Confirmar proveedor, precio y stock."
    },
    {
      "id": "ref-HER01",
      "sku": "HER01",
      "name": "Destornillador manual de precisión 24 en 1",
      "category": "Herramientas y accesorios tecnológicos",
      "stock": "",
      "cost": "",
      "price": "",
      "source": "Informe KYMBAYA PRODUCT INTELLIGENCE",
      "notes": "Referencia de investigación comercial. Confirmar proveedor, precio y stock."
    },
    {
      "id": "ref-MAS01",
      "sku": "MAS01",
      "name": "Cepillo reutilizable quitapelos para ropa y sofá",
      "category": "Mascotas",
      "stock": "",
      "cost": "",
      "price": "",
      "source": "Informe KYMBAYA PRODUCT INTELLIGENCE",
      "notes": "Referencia de investigación comercial. Confirmar proveedor, precio y stock."
    },
    {
      "id": "ref-AUT01",
      "sku": "AUT01",
      "name": "Kit de brochas y microfibra para detailing",
      "category": "Accesorios para automóviles y motocicletas",
      "stock": "",
      "cost": "",
      "price": "",
      "source": "Informe KYMBAYA PRODUCT INTELLIGENCE",
      "notes": "Referencia de investigación comercial. Confirmar proveedor, precio y stock."
    },
    {
      "id": "ref-HOG01",
      "sku": "HOG01",
      "name": "Bolsas al vacío para ropa con bomba manual",
      "category": "Hogar y organización",
      "stock": "",
      "cost": "",
      "price": "",
      "source": "Informe KYMBAYA PRODUCT INTELLIGENCE",
      "notes": "Referencia de investigación comercial. Confirmar proveedor, precio y stock."
    },
    {
      "id": "ref-MAS02",
      "sku": "MAS02",
      "name": "Dispensador de paseo con rollos de repuesto",
      "category": "Mascotas",
      "stock": "",
      "cost": "",
      "price": "",
      "source": "Informe KYMBAYA PRODUCT INTELLIGENCE",
      "notes": "Referencia de investigación comercial. Confirmar proveedor, precio y stock."
    },
    {
      "id": "ref-OFI01",
      "sku": "OFI01",
      "name": "Soporte plegable de aluminio para portátil",
      "category": "Productividad y oficina",
      "stock": "",
      "cost": "",
      "price": "",
      "source": "Informe KYMBAYA PRODUCT INTELLIGENCE",
      "notes": "Referencia de investigación comercial. Confirmar proveedor, precio y stock."
    },
    {
      "id": "ref-COT01",
      "sku": "COT01",
      "name": "Cubos organizadores para maleta",
      "category": "Accesorios y artículos de uso cotidiano",
      "stock": "",
      "cost": "",
      "price": "",
      "source": "Informe KYMBAYA PRODUCT INTELLIGENCE",
      "notes": "Referencia de investigación comercial. Confirmar proveedor, precio y stock."
    },
    {
      "id": "ref-FIT01",
      "sku": "FIT01",
      "name": "Kit de bandas textiles de tres resistencias",
      "category": "Fitness y accesorios deportivos",
      "stock": "",
      "cost": "",
      "price": "",
      "source": "Informe KYMBAYA PRODUCT INTELLIGENCE",
      "notes": "Referencia de investigación comercial. Confirmar proveedor, precio y stock."
    },
    {
      "id": "ref-LIM03",
      "sku": "LIM03",
      "name": "Cepillo angosto para rieles con recogedor",
      "category": "Limpieza y mantenimiento",
      "stock": "",
      "cost": "",
      "price": "",
      "source": "Informe KYMBAYA PRODUCT INTELLIGENCE",
      "notes": "Referencia de investigación comercial. Confirmar proveedor, precio y stock."
    },
    {
      "id": "ref-OFI02",
      "sku": "OFI02",
      "name": "Kit de clips adhesivos para cables de escritorio",
      "category": "Productividad y oficina",
      "stock": "",
      "cost": "",
      "price": "",
      "source": "Informe KYMBAYA PRODUCT INTELLIGENCE",
      "notes": "Referencia de investigación comercial. Confirmar proveedor, precio y stock."
    },
    {
      "id": "ref-AUT02",
      "sku": "AUT02",
      "name": "Soporte de celular para rejilla de automóvil",
      "category": "Accesorios para automóviles y motocicletas",
      "stock": "",
      "cost": "",
      "price": "",
      "source": "Informe KYMBAYA PRODUCT INTELLIGENCE",
      "notes": "Referencia de investigación comercial. Confirmar proveedor, precio y stock."
    },
    {
      "id": "ref-LIM02",
      "sku": "LIM02",
      "name": "Set de microfibras codificadas por superficie",
      "category": "Limpieza y mantenimiento",
      "stock": "",
      "cost": "",
      "price": "",
      "source": "Informe KYMBAYA PRODUCT INTELLIGENCE",
      "notes": "Referencia de investigación comercial. Confirmar proveedor, precio y stock."
    },
    {
      "id": "ref-FIT03",
      "sku": "FIT03",
      "name": "Correa ajustable para esterilla de yoga",
      "category": "Fitness y accesorios deportivos",
      "stock": "",
      "cost": "",
      "price": "",
      "source": "Informe KYMBAYA PRODUCT INTELLIGENCE",
      "notes": "Referencia de investigación comercial. Confirmar proveedor, precio y stock."
    },
    {
      "id": "ref-FIT02",
      "sku": "FIT02",
      "name": "Cuerda para saltar ajustable",
      "category": "Fitness y accesorios deportivos",
      "stock": "",
      "cost": "",
      "price": "",
      "source": "Informe KYMBAYA PRODUCT INTELLIGENCE",
      "notes": "Referencia de investigación comercial. Confirmar proveedor, precio y stock."
    },
    {
      "id": "ref-SEG02",
      "sku": "SEG02",
      "name": "Mirilla óptica de puerta",
      "category": "Seguridad doméstica",
      "stock": "",
      "cost": "",
      "price": "",
      "source": "Informe KYMBAYA PRODUCT INTELLIGENCE",
      "notes": "Referencia de investigación comercial. Confirmar proveedor, precio y stock."
    },
    {
      "id": "ref-BIE01",
      "sku": "BIE01",
      "name": "Antifaz 3D opaco para viaje",
      "category": "Bienestar y comodidad",
      "stock": "",
      "cost": "",
      "price": "",
      "source": "Informe KYMBAYA PRODUCT INTELLIGENCE",
      "notes": "Referencia de investigación comercial. Confirmar proveedor, precio y stock."
    },
    {
      "id": "ref-BEL02",
      "sku": "BEL02",
      "name": "Cosmetiquera con compartimentos lavables",
      "category": "Belleza y cuidado personal",
      "stock": "",
      "cost": "",
      "price": "",
      "source": "Informe KYMBAYA PRODUCT INTELLIGENCE",
      "notes": "Referencia de investigación comercial. Confirmar proveedor, precio y stock."
    },
    {
      "id": "ref-TEC01",
      "sku": "TEC01",
      "name": "Hub USB-C multipuerto con compatibilidad documentada",
      "category": "Tecnología y gadgets",
      "stock": "",
      "cost": "",
      "price": "",
      "source": "Informe KYMBAYA PRODUCT INTELLIGENCE",
      "notes": "Referencia de investigación comercial. Confirmar proveedor, precio y stock."
    },
    {
      "id": "ref-BIE02",
      "sku": "BIE02",
      "name": "Kit de masaje manual de rodillo y pelota",
      "category": "Bienestar y comodidad",
      "stock": "",
      "cost": "",
      "price": "",
      "source": "Informe KYMBAYA PRODUCT INTELLIGENCE",
      "notes": "Referencia de investigación comercial. Confirmar proveedor, precio y stock."
    },
    {
      "id": "ref-BEL01",
      "sku": "BEL01",
      "name": "Rizador de satén sin calor con pinza",
      "category": "Belleza y cuidado personal",
      "stock": "",
      "cost": "",
      "price": "",
      "source": "Informe KYMBAYA PRODUCT INTELLIGENCE",
      "notes": "Referencia de investigación comercial. Confirmar proveedor, precio y stock."
    },
    {
      "id": "ref-COT03",
      "sku": "COT03",
      "name": "Portadocumentos de viaje familiar",
      "category": "Accesorios y artículos de uso cotidiano",
      "stock": "",
      "cost": "",
      "price": "",
      "source": "Informe KYMBAYA PRODUCT INTELLIGENCE",
      "notes": "Referencia de investigación comercial. Confirmar proveedor, precio y stock."
    },
    {
      "id": "ref-OFI04",
      "sku": "OFI04",
      "name": "Reposapiés de escritorio",
      "category": "Productividad y oficina",
      "stock": "",
      "cost": "",
      "price": "",
      "source": "Informe KYMBAYA PRODUCT INTELLIGENCE",
      "notes": "Referencia de investigación comercial. Confirmar proveedor, precio y stock."
    },
    {
      "id": "ref-MAS03",
      "sku": "MAS03",
      "name": "Guante removedor de pelo para mascotas",
      "category": "Mascotas",
      "stock": "",
      "cost": "",
      "price": "",
      "source": "Informe KYMBAYA PRODUCT INTELLIGENCE",
      "notes": "Referencia de investigación comercial. Confirmar proveedor, precio y stock."
    },
    {
      "id": "ref-AUT03",
      "sku": "AUT03",
      "name": "Organizador plegable de baúl",
      "category": "Accesorios para automóviles y motocicletas",
      "stock": "",
      "cost": "",
      "price": "",
      "source": "Informe KYMBAYA PRODUCT INTELLIGENCE",
      "notes": "Referencia de investigación comercial. Confirmar proveedor, precio y stock."
    },
    {
      "id": "ref-COT02",
      "sku": "COT02",
      "name": "Neceser colgante de viaje",
      "category": "Accesorios y artículos de uso cotidiano",
      "stock": "",
      "cost": "",
      "price": "",
      "source": "Informe KYMBAYA PRODUCT INTELLIGENCE",
      "notes": "Referencia de investigación comercial. Confirmar proveedor, precio y stock."
    },
    {
      "id": "ref-OFI05",
      "sku": "OFI05",
      "name": "Bandeja apilable para documentos",
      "category": "Productividad y oficina",
      "stock": "",
      "cost": "",
      "price": "",
      "source": "Informe KYMBAYA PRODUCT INTELLIGENCE",
      "notes": "Referencia de investigación comercial. Confirmar proveedor, precio y stock."
    },
    {
      "id": "ref-AUT04",
      "sku": "AUT04",
      "name": "Parasol plegable para parabrisas",
      "category": "Accesorios para automóviles y motocicletas",
      "stock": "",
      "cost": "",
      "price": "",
      "source": "Informe KYMBAYA PRODUCT INTELLIGENCE",
      "notes": "Referencia de investigación comercial. Confirmar proveedor, precio y stock."
    },
    {
      "id": "ref-SEG01",
      "sku": "SEG01",
      "name": "Sensor autónomo de apertura con alarma",
      "category": "Seguridad doméstica",
      "stock": "",
      "cost": "",
      "price": "",
      "source": "Informe KYMBAYA PRODUCT INTELLIGENCE",
      "notes": "Referencia de investigación comercial. Confirmar proveedor, precio y stock."
    },
    {
      "id": "ref-AUT05",
      "sku": "AUT05",
      "name": "Paño automotriz de microfibra para secado",
      "category": "Accesorios para automóviles y motocicletas",
      "stock": "",
      "cost": "",
      "price": "",
      "source": "Informe KYMBAYA PRODUCT INTELLIGENCE",
      "notes": "Referencia de investigación comercial. Confirmar proveedor, precio y stock."
    },
    {
      "id": "ref-LIM08",
      "sku": "LIM08",
      "name": "Cepillo para juntas de baldosa manual",
      "category": "Limpieza y mantenimiento",
      "stock": "",
      "cost": "",
      "price": "",
      "source": "Informe KYMBAYA PRODUCT INTELLIGENCE",
      "notes": "Referencia de investigación comercial. Confirmar proveedor, precio y stock."
    },
    {
      "id": "ref-COT07",
      "sku": "COT07",
      "name": "Funda con asa para termo",
      "category": "Accesorios y artículos de uso cotidiano",
      "stock": "",
      "cost": "",
      "price": "",
      "source": "Informe KYMBAYA PRODUCT INTELLIGENCE",
      "notes": "Referencia de investigación comercial. Confirmar proveedor, precio y stock."
    },
    {
      "id": "ref-HOG11",
      "sku": "HOG11",
      "name": "Bolsa colgante para almacenamiento de prendas",
      "category": "Hogar y organización",
      "stock": "",
      "cost": "",
      "price": "",
      "source": "Informe KYMBAYA PRODUCT INTELLIGENCE",
      "notes": "Referencia de investigación comercial. Confirmar proveedor, precio y stock."
    },
    {
      "source": "REVISAR / Productos / Hogar",
      "sku": "H001",
      "id": "ref-H001",
      "price": "",
      "cost": "",
      "category": "Hogar",
      "notes": "Ficha visual H001. Confirmar proveedor, precio y stock.",
      "name": "Matamosquitos",
      "stock": ""
    }
  ],
  "custom": {},
  "titles": {}
}$kymbaya_1e118d192fba43eb9c4056d8ab9b523e$::jsonb)
on conflict (id) do nothing;
commit;
NOTIFY pgrst, 'reload schema';
