import { Hono } from "hono";
import { serve } from "@hono/node-server";
import { registerSnapHandler } from "@farcaster/snap-hono";

const app = new Hono();

// In-memory counter (resets on server restart)
let count = 0;

const BASE_URL =
  process.env.SNAP_PUBLIC_BASE_URL ?? "http://localhost:3003";

function counterSnap() {
  return {
    version: "2.0" as const,
    theme: { accent: "blue" as const },
    ui: {
      root: "page",
      elements: {
        page: {
          type: "stack" as const,
          props: { gap: "md" as const },
          children: ["title", "count-text", "buttons"],
        },
        title: {
          type: "text" as const,
          props: { content: "Counter", weight: "bold" as const, align: "center" as const },
        },
        "count-text": {
          type: "text" as const,
          props: {
            content: `${count}`,
            weight: "bold" as const,
            align: "center" as const,
          },
        },
        buttons: {
          type: "stack" as const,
          props: { direction: "horizontal" as const, gap: "sm" as const, justify: "center" as const },
          children: ["dec-btn", "inc-btn"],
        },
        "dec-btn": {
          type: "button" as const,
          props: { label: "− Decrease", icon: "minus" as const },
          on: {
            press: {
              action: "submit" as const,
              params: { target: `${BASE_URL}/?action=dec` },
            },
          },
        },
        "inc-btn": {
          type: "button" as const,
          props: { label: "+ Increase", variant: "primary" as const, icon: "plus" as const },
          on: {
            press: {
              action: "submit" as const,
              params: { target: `${BASE_URL}/?action=inc` },
            },
          },
        },
      },
    },
  };
}

registerSnapHandler(app, async (ctx) => {
  if (ctx.action.type === "post") {
    const url = new URL(ctx.request.url);
    const action = url.searchParams.get("action");
    if (action === "inc") {
      count++;
    } else if (action === "dec") {
      count--;
    }
  }

  return counterSnap();
});

const port = Number(process.env.PORT ?? 3003);
console.log(`Counter snap running at http://localhost:${port}`);
serve({ fetch: app.fetch, port });
