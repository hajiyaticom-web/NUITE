-- Roles
create type public.app_role as enum ('admin', 'user');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  role public.app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "Users read own roles" on public.user_roles
  for select to authenticated using (user_id = (select auth.uid()));

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

create table public.admin_invitations (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  role public.app_role not null default 'admin',
  used_at timestamptz,
  created_at timestamptz not null default now()
);
grant select, insert, delete on public.admin_invitations to authenticated;
grant all on public.admin_invitations to service_role;
alter table public.admin_invitations enable row level security;
create policy "Admins manage invitations" on public.admin_invitations
  for all to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));

-- Settings
create table public.store_settings (
  id integer primary key default 1 check (id = 1),
  whatsapp_number text,
  shipping_fee_mad integer not null default 0 check (shipping_fee_mad >= 0),
  contact_email text,
  instagram_url text
);
grant select on public.store_settings to anon, authenticated;
grant update on public.store_settings to authenticated;
grant all on public.store_settings to service_role;
alter table public.store_settings enable row level security;
create policy "Anyone reads settings (anon)" on public.store_settings for select to anon using (true);
create policy "Anyone reads settings" on public.store_settings for select to authenticated using (true);
create policy "Admins update settings" on public.store_settings for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));
insert into public.store_settings (id) values (1);

-- Catalogue
create table public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  reference text not null unique,
  name text not null,
  description text not null default '',
  details text not null default '',
  price_mad integer not null check (price_mad >= 0),
  collection text not null default 'signature' check (collection in ('satin', 'soft-comfort', 'signature')),
  is_new boolean not null default false,
  is_best_seller boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
create index products_collection_idx on public.products (collection);
grant select on public.products to anon;
grant select, insert, update, delete on public.products to authenticated;
grant all on public.products to service_role;
alter table public.products enable row level security;
create policy "Public reads active products" on public.products for select to anon using (is_active);
create policy "Signed-in reads active products, admins all" on public.products for select to authenticated
  using (is_active or (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins insert products" on public.products for insert to authenticated
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update products" on public.products for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete products" on public.products for delete to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));

create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  color text not null check (color in ('beige', 'blue', 'green', 'pink', 'black')),
  url text not null,
  position integer not null default 0,
  created_at timestamptz not null default now()
);
create index product_images_product_id_idx on public.product_images (product_id, color, position);
grant select on public.product_images to anon;
grant select, insert, update, delete on public.product_images to authenticated;
grant all on public.product_images to service_role;
alter table public.product_images enable row level security;
create policy "Public reads images" on public.product_images for select to anon using (true);
create policy "Signed-in reads images" on public.product_images for select to authenticated using (true);
create policy "Admins insert images" on public.product_images for insert to authenticated
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update images" on public.product_images for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete images" on public.product_images for delete to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));

create table public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  color text not null check (color in ('beige', 'blue', 'green', 'pink', 'black')),
  size text not null check (size in ('S', 'M', 'L', 'XL', 'XXL')),
  stock integer not null default 0 check (stock >= 0),
  unique (product_id, color, size)
);
grant select on public.product_variants to anon;
grant select, insert, update, delete on public.product_variants to authenticated;
grant all on public.product_variants to service_role;
alter table public.product_variants enable row level security;
create policy "Public reads variants" on public.product_variants for select to anon using (true);
create policy "Signed-in reads variants" on public.product_variants for select to authenticated using (true);
create policy "Admins insert variants" on public.product_variants for insert to authenticated
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update variants" on public.product_variants for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete variants" on public.product_variants for delete to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));

-- Every product always has exactly 5 colours x 5 sizes
create or replace function public.create_product_variants()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.product_variants (product_id, color, size)
  select new.id, c, s
  from unnest(array['beige','blue','green','pink','black']) c
  cross join unnest(array['S','M','L','XL','XXL']) s
  on conflict do nothing;
  return new;
end $$;
revoke execute on function public.create_product_variants() from public, anon, authenticated;
create trigger products_create_variants after insert on public.products
  for each row execute function public.create_product_variants();

-- Orders
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  public_token uuid not null unique default gen_random_uuid(),
  customer_name text not null,
  phone text not null,
  city text not null,
  address text not null,
  notes text,
  payment_method text not null default 'cod' check (payment_method = 'cod'),
  status text not null default 'pending' check (status in ('pending','confirmed','processing','shipped','delivered','cancelled')),
  subtotal_mad integer not null default 0,
  shipping_mad integer not null default 0,
  total_mad integer not null default 0,
  created_at timestamptz not null default now()
);
create index orders_created_at_idx on public.orders (created_at desc);
create index orders_status_idx on public.orders (status);
grant select, update on public.orders to authenticated;
grant all on public.orders to service_role;
alter table public.orders enable row level security;
create policy "Admins read orders" on public.orders for select to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update orders" on public.orders for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  variant_id uuid references public.product_variants(id) on delete set null,
  product_name text not null,
  reference text not null,
  color text not null,
  size text not null,
  quantity integer not null check (quantity > 0),
  unit_price_mad integer not null
);
create index order_items_order_id_idx on public.order_items (order_id);
create index order_items_product_id_idx on public.order_items (product_id);
create index order_items_variant_id_idx on public.order_items (variant_id);
grant select on public.order_items to authenticated;
grant all on public.order_items to service_role;
alter table public.order_items enable row level security;
create policy "Admins read order items" on public.order_items for select to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));

-- Checkout: validates stock, takes prices from the catalogue, decrements inventory
create or replace function public.place_order(
  _customer_name text, _phone text, _city text, _address text, _notes text, _items jsonb
) returns jsonb language plpgsql security definer set search_path = public as $$
declare
  _order_id uuid;
  _number text;
  _token uuid;
  _subtotal integer := 0;
  _shipping integer := 0;
  _item jsonb;
  _qty integer;
  _v record;
begin
  if _items is null or jsonb_typeof(_items) <> 'array' or jsonb_array_length(_items) = 0 then
    raise exception 'EMPTY_CART';
  end if;
  select coalesce(s.shipping_fee_mad, 0) into _shipping from public.store_settings s where s.id = 1;
  _shipping := coalesce(_shipping, 0);
  _number := 'NU-' || to_char(now(), 'YYMMDD') || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));

  insert into public.orders (order_number, customer_name, phone, city, address, notes, shipping_mad)
  values (_number, _customer_name, _phone, _city, _address, nullif(_notes, ''), _shipping)
  returning orders.id, orders.public_token into _order_id, _token;

  for _item in select * from jsonb_array_elements(_items) loop
    _qty := (_item->>'quantity')::integer;
    if _qty is null or _qty < 1 or _qty > 20 then
      raise exception 'INVALID_QUANTITY';
    end if;
    select v.id as variant_id, v.stock, v.color, v.size, p.id as product_id, p.name, p.reference, p.price_mad
      into _v
      from public.product_variants v
      join public.products p on p.id = v.product_id
      where v.id = (_item->>'variant_id')::uuid and p.is_active
      for update of v;
    if not found then
      raise exception 'VARIANT_NOT_FOUND';
    end if;
    if _v.stock < _qty then
      raise exception 'OUT_OF_STOCK|%|%|%', _v.name, _v.color, _v.size;
    end if;
    update public.product_variants set stock = stock - _qty where id = _v.variant_id;
    insert into public.order_items (order_id, product_id, variant_id, product_name, reference, color, size, quantity, unit_price_mad)
    values (_order_id, _v.product_id, _v.variant_id, _v.name, _v.reference, _v.color, _v.size, _qty, _v.price_mad);
    _subtotal := _subtotal + _v.price_mad * _qty;
  end loop;

  update public.orders set subtotal_mad = _subtotal, total_mad = _subtotal + _shipping where id = _order_id;
  return jsonb_build_object('order_number', _number, 'token', _token);
end $$;
revoke execute on function public.place_order(text, text, text, text, text, jsonb) from public, anon, authenticated;
grant execute on function public.place_order(text, text, text, text, text, jsonb) to service_role;

-- Cancelling an order returns its stock; re-opening takes it again
create or replace function public.orders_restock_on_cancel()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.status = 'cancelled' and old.status <> 'cancelled' then
    update public.product_variants v set stock = v.stock + i.quantity
      from public.order_items i where i.order_id = new.id and i.variant_id = v.id;
  elsif old.status = 'cancelled' and new.status <> 'cancelled' then
    update public.product_variants v set stock = greatest(v.stock - i.quantity, 0)
      from public.order_items i where i.order_id = new.id and i.variant_id = v.id;
  end if;
  return new;
end $$;
revoke execute on function public.orders_restock_on_cancel() from public, anon, authenticated;
create trigger orders_restock after update of status on public.orders
  for each row execute function public.orders_restock_on_cancel();

-- Newsletter and contact
create table public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  created_at timestamptz not null default now()
);
grant select, delete on public.newsletter_subscribers to authenticated;
grant all on public.newsletter_subscribers to service_role;
alter table public.newsletter_subscribers enable row level security;
create policy "Admins read subscribers" on public.newsletter_subscribers for select to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete subscribers" on public.newsletter_subscribers for delete to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));

create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text,
  phone text,
  message text not null,
  created_at timestamptz not null default now()
);
create index contact_messages_created_at_idx on public.contact_messages (created_at desc);
grant select, delete on public.contact_messages to authenticated;
grant all on public.contact_messages to service_role;
alter table public.contact_messages enable row level security;
create policy "Admins read messages" on public.contact_messages for select to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete messages" on public.contact_messages for delete to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));

-- Product photo uploads (admins only)
create policy "Admins upload product images" on storage.objects for insert to authenticated
  with check (bucket_id = 'product-images' and (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update product images" on storage.objects for update to authenticated
  using (bucket_id = 'product-images' and (select public.has_role((select auth.uid()), 'admin')))
  with check (bucket_id = 'product-images' and (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete product images" on storage.objects for delete to authenticated
  using (bucket_id = 'product-images' and (select public.has_role((select auth.uid()), 'admin')));

-- Starter catalogue
insert into public.products (id, slug, reference, name, description, price_mad, collection, is_new, is_best_seller) values
  ('00000000-0000-0000-0000-000000000001', 'pyjama-aube', 'NU-001', 'Pyjama Aube', 'Un ensemble chemise à col cranté et pantalon ample, à l''allure fluide et lumineuse. La pièce emblématique de nos soirées calmes.', 449, 'satin', false, true),
  ('00000000-0000-0000-0000-000000000002', 'pyjama-etoile', 'NU-002', 'Pyjama Étoile', 'Chemise à manches courtes et short assorti : une silhouette légère et féminine pour les nuits douces.', 379, 'satin', true, true),
  ('00000000-0000-0000-0000-000000000003', 'pyjama-douceur', 'NU-003', 'Pyjama Douceur', 'Haut à manches longues et pantalon resserré aux chevilles, pensés pour un confort enveloppant du soir au matin.', 349, 'soft-comfort', false, true),
  ('00000000-0000-0000-0000-000000000004', 'pyjama-cocon', 'NU-004', 'Pyjama Cocon', 'Ensemble côtelé à col V et pantalon large, pour les moments de détente où l''on prend enfin son temps.', 399, 'soft-comfort', true, false),
  ('00000000-0000-0000-0000-000000000005', 'pyjama-signature', 'NU-005', 'Pyjama Signature', 'Le pyjama classique revisité : chemise à poche poitrine, passepoil contrasté et pantalon droit. Intemporel.', 499, 'signature', false, true),
  ('00000000-0000-0000-0000-000000000006', 'pyjama-minuit', 'NU-006', 'Pyjama Minuit', 'Haut croisé à col châle, ceinturé à la taille, et pantalon fluide assorti. L''élégance du soir, tout en souplesse.', 549, 'signature', true, false);

update public.product_variants set stock = abs(hashtext(id::text)) % 9;