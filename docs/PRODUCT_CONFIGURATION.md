# Product configuration

## Where things live
| What | File |
| --- | --- |
| Products, variants, prices, stock | `src/data/products.ts` |
| Pet and product categories | `src/data/categories.ts` |
| Delivery zones and charges, contact details, WhatsApp | `src/config/store.ts`, `.env` |
| Animals in the world | `src/data/animals.ts` |
| Chapter copy | `src/config/chapters.ts` |
| FAQs | `src/data/faqs.ts` |

## Adding or editing a product
Products are written as compact `Def` objects and expanded by `build()`:

```ts
{
  id: 'cat-kitten-salmon',            // stable; used in cart storage and image file names
  name: 'Kitten Food — Salmon',
  brand: 'Mickie Kitchen',
  pet: 'cats',                        // cats | dogs | birds | rabbits | fish
  category: 'food',                   // food | treats | grooming | accessories | toys | litter-care
  type: 'Dry food',
  short: 'One-sentence description.',
  model: { kind: 'bag', color: '#E9DCC3', accent: '#B74B2B', label: 'Kitten' },
  variants: [['1kg', 650], ['3kg', 1750, false]],   // [label, price in taka, available?]
  variantKind: 'weight',              // weight | size | color | pack
  viewer3d: true,                     // show the interactive 3D viewer in the product modal
  featured: true,
  bundleSlot: 'food',                 // food | treats | bowl | toy | grooming | accessory
  tags: ['kitten', 'salmon'],
}
```

- **Prices** are written in taka in the `Def` and stored as integer **poisha** (`taka × 100`). All maths uses integers; `formatPrice` shows `৳1,850`.
- **Stock**: set a variant's third value to `false` to mark it unavailable. A product with no available variant shows "Out of stock" and cannot be added.
- **SKUs** are derived (`MW-<ID>-<VARIANT>`); replace with real SKUs if the shop has them.
- **Descriptions**: do not add ingredients, nutrition values, feeding guides or health claims unless they come from verified manufacturer information.
- **Images**: after adding a product, run `node scripts/render-thumbnails.mjs http://127.0.0.1:5173 <productId>` with the dev server running. It writes `public/images/products/<id>.webp`. A real photo can replace that file instead.

## Delivery zones
`storeConfig.deliveryZones` lists `{ id, name, charge }` with `charge` in poisha, or `null` for "To be confirmed". The current values (৳60 / ৳100 / ৳130) are demonstration rates.

## Contact details and WhatsApp
`phone`, `email`, `address`, `businessHours` and social URLs are `null` and render as "To be confirmed". Set the WhatsApp number via `VITE_WHATSAPP_NUMBER` (digits, international format, e.g. `8801XXXXXXXXX`).
