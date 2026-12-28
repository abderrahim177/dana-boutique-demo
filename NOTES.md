# DANA — boutique storefront demo

A single-page React storefront built to match the design of a reference video the user shared
(a before/after redesign reel). It is a **fictional shop**: DANA / دانة does not exist, the products
are generated images, the prices are placeholders, and the checkout takes no payment.

Live demo: https://abderrahim177.github.io/dana-boutique-demo/

## What the reference does

- **Hero** — a deep-green salon wall with a gold clothes rail. One garment per screen hangs from a
  wooden hanger, its hook over the rail. A very large ghost word (DRESS, SKIRT, SHIRT, JACKET, TOP)
  sits behind it in cream at ~10% opacity.
- **Colour** — three stacked swatches at the right edge of the garment. The active one grows and
  gets a cream ring, and the garment image changes to that colour.
- **Buy block** — product name on the left, price on the right, S / M / L / XL pills (active pill
  cream-filled), then a full-width burgundy pill: "Add to bag".
- **Header** — "DANA دانة" on the left, bag icon with a live count on the right.
- **Navigation** — products slide horizontally, previous / next.
- **Add to bag** — the garment flies into a burgundy paper bag with rope handles and the wordmark
  printed on it, a count badge pops, then the bag animates up and away.
- **Bag** — a real drawer: the added line with its thumbnail, colour and size, quantity +/-, remove,
  and a subtotal that follows.
- **Collection** — a second section on the same wall and rail, several garments hanging at once,
  a plant in a green vase bottom-left, a huge "Collection" word bottom-right, a skirting board and a
  wood floor at the very bottom.

## What is matched

Layout, palette (deep green / gold / burgundy / cream), type scale and weights, the ghost-word
behind the product, swatch behaviour, size pills, the add-to-bag flight into the bag, the bag drawer,
the collection section, the skirting board and floor, the horizontal product transition, and the
responsive behaviour down to 390px.

## What is not matched exactly

- **Fonts** — the reference's typefaces are not identifiable from the video. Poppins (latin) and
  Almarai (arabic) are self-hosted substitutes chosen to sit close to the reference's grotesque.
- **Product photography** — the reference uses real fashion photographs. These garments are
  generated images on transparent backgrounds, recoloured per swatch.
- **Products and prices** — invented for the demo. Nothing here reflects a real shop.
- **Checkout** — the "Checkout" button only shows a demo notice. No payment, no order.
- **The end card** — the reference video ends on the studio's credit card ("WEB.WEB / DM us for your
  website"). That credit is not copied; the footer here is a plain demo disclaimer instead.
- **Micro-details** — the reference has small studio touches (light falloff on the wall, a shadow of
  the rail) that are approximated with CSS gradients rather than photography.

## Stack

Vite, React 18, Tailwind CSS v4, Framer Motion, lucide-react. Fonts self-hosted.
The build output is committed to `docs/` and served by GitHub Pages from `main` / `docs`.

```bash
npm install
npm run dev      # local
npm run build    # writes docs/
```
