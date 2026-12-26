ALTER TABLE public.farm_market_listings
  ADD COLUMN price_unit text CHECK (price_unit IS NULL OR (char_length(price_unit) BETWEEN 1 AND 18 AND price_unit !~ '[[:cntrl:]]')),
  ADD COLUMN photo_jpeg text CHECK (photo_jpeg IS NULL OR
    (octet_length(photo_jpeg) BETWEEN 40 AND 100000 AND left(photo_jpeg,26) = 'data:image/jpeg;base64,/9j' AND photo_jpeg ~ '^data:image/jpeg;base64,[A-Za-z0-9+/]+={0,2}$'));
