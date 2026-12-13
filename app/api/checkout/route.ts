import { NextResponse } from "next/server";
import { getOrder, saveOrder } from "@/lib/store";
import { APP_URL, PRICE_CENTS, stripe } from "@/lib/stripe";

export async function POST(req: Request) {
  const { id } = await req.json();
  const o = await getOrder(id);
  if (!o) return NextResponse.json({ error: "Nema narudžbe." }, { status: 404 });

  if (!stripe) {
    // Demo način bez naplate
    o.status = "paid";
    await saveOrder(o);
    return NextResponse.json({ url: `/narudzba/${o.id}` });
  }

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    customer_email: o.request.email,
    line_items: [{
      quantity: 1,
      price_data: {
        currency: "eur",
        unit_amount: PRICE_CENTS,
        product_data: { name: `Personalizirana pjesma: ${o.title}`.slice(0, 250) },
      },
    }],
    metadata: { orderId: o.id },
    success_url: `${APP_URL}/narudzba/${o.id}?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${APP_URL}/narudzba/${o.id}`,
  });
  o.stripeSessionId = session.id;
  await saveOrder(o);
  return NextResponse.json({ url: session.url });
}
