# Order workflow

MickieWorld has no payment gateway or order backend. Orders are **Cash on Delivery, confirmed on WhatsApp**. The site never creates order IDs or says an order is confirmed.

## Customer journey
1. **Add to bag** from a product card (default variant), the product modal (choose variant and quantity), or the Pet Essentials builder (adds a grouped bundle).
2. **Bag drawer**: change quantities (1–20), remove lines or whole bundles, see subtotal. The bag is saved in LocalStorage and re-checked against the catalogue on every visit.
3. **Checkout** (modal): name, Bangladeshi mobile number (`01XXXXXXXXX`, `+880` accepted), district/city, area, full address, delivery zone, optional notes. Validated with Zod; errors are announced to screen readers.
4. **Review**: the order summary with subtotal, delivery charge (or "To be confirmed"), estimated total and "Cash on Delivery". The prepared WhatsApp message is shown in full.
5. **Send on WhatsApp** opens `https://wa.me/<number>?text=<message>`. Without a configured number it opens `https://wa.me/?text=<message>` and explains that the customer picks the chat. A **Copy** button copies the message.
6. **The shop confirms** availability, final price and delivery on WhatsApp. Payment is cash on arrival.

There is also a quick "Order on WhatsApp" enquiry from the product modal and the bag that sends the items without delivery details.

## Message format
```
Hello MickieWorld!
I would like to place the following order.

CUSTOMER INFORMATION
Name: …
Phone: …
Delivery Address: <address>, <area>, <district>

ORDER DETAILS

1. Premium Adult Cat Food — Chicken & Fish
Pet Category: Cats
Variant: 3kg
Quantity: 2
Unit Price: ৳1,850 BDT
Total: ৳3,700 BDT

ORDER SUMMARY
Subtotal: …
Delivery Charge: … | To Be Confirmed
Delivery Zone: …
Estimated Total: …
Payment Method: Cash on Delivery
Additional Notes: …

Please confirm my order and delivery availability.
Thank you!
```
Built by `buildOrderMessage` in `src/utils/whatsapp.ts` from real cart state (unit-tested).

## Privacy
Customer details live only in form state while the checkout is open. They are not written to LocalStorage, cookies or analytics. Analytics events carry product IDs and values only, are consent-gated, and there is no `purchase` event because opening WhatsApp is not a completed order.
