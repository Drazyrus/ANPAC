
-- 1. TABLA DE PERFILES (Extiende Auth.Users)
CREATE TABLE profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  email TEXT UNIQUE,
  role TEXT CHECK (role IN ('admin', 'vendedor', 'cliente')) DEFAULT 'cliente',
  full_name TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. TABLA DE PRODUCTOS (Inventario Maestro)
CREATE TABLE products (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  sku TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  price DECIMAL(12,2) NOT NULL,
  stock INTEGER DEFAULT 0,
  category TEXT,
  image_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. TABLA DE PEDIDOS
CREATE TABLE orders (
  id TEXT PRIMARY KEY, -- Formato ANP-XXXXX
  user_id UUID REFERENCES auth.users NOT NULL,
  customer_details JSONB, -- Razon social, NIT, etc.
  total DECIMAL(12,2) NOT NULL,
  status TEXT DEFAULT 'Esperando Aprobación',
  progress INTEGER DEFAULT 15,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. TABLA DE ITEMS DE PEDIDO
CREATE TABLE order_items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id TEXT REFERENCES orders(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id),
  quantity INTEGER NOT NULL,
  unit_price DECIMAL(12,2) NOT NULL
);

-- 5. TRIGGER PARA ACTUALIZAR STOCK AUTOMÁTICAMENTE
-- Se ejecuta cuando un pedido se marca como 'Aprobado'
CREATE OR REPLACE FUNCTION update_stock_on_approval()
RETURNS TRIGGER AS $$
BEGIN
  IF (NEW.status = 'Aprobado' AND OLD.status != 'Aprobado') THEN
    UPDATE products
    SET stock = stock - items.quantity
    FROM (SELECT product_id, quantity FROM order_items WHERE order_id = NEW.id) AS items
    WHERE products.id = items.product_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_stock
AFTER UPDATE ON orders
FOR EACH ROW
EXECUTE FUNCTION update_stock_on_approval();

-- 6. POLÍTICAS RLS (Seguridad)
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Cualquiera puede ver productos" ON products FOR SELECT USING (true);
CREATE POLICY "Solo admins editan productos" ON products FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

CREATE POLICY "Clientes ven sus propios pedidos" ON orders FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Admins ven todos los pedidos" ON orders FOR SELECT USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'vendedor'))
);
CREATE POLICY "Clientes crean sus pedidos" ON orders FOR INSERT WITH CHECK (auth.uid() = user_id);
