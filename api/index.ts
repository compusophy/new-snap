import { Hono } from "hono";
import { handle } from "hono/vercel";
import { cors } from "hono/cors";

export const config = {
  runtime: "nodejs",
};

const MEDIA_TYPE = "application/vnd.farcaster.snap+json";

const app = new Hono().basePath("/api");

let count = 0;

const BASE_URL = process.env.SNAP_PUBLIC_BASE_URL ?? "http://localhost:3003";

function counterSnap() {
  return {
    version: "2.0",
    theme: { accent: "blue" },
    ui: {
      root: "page",
      elements: {
        page: {
          type: "stack",
          props: { gap: "md" },
          children: ["title", "count-text", "buttons"],
        },
        title: {
          type: "text",
          props: {
            content: "Counter",
            weight: "bold",
            align: "center",
          },
        },
        "count-text": {
          type: "text",
          props: {
            content: `${count}`,
            weight: "bold",
            align: "center",
          },
        },
        buttons: {
          type: "stack",
          props: {
            direction: "horizontal",
            gap: "sm",
            justify: "center",
          },
          children: ["dec-btn", "inc-btn"],
        },
        "dec-btn": {
          type: "button",
          props: { label: "− Decrease", icon: "minus" },
          on: {
            press: {
              action: "submit",
              params: { target: `${BASE_URL}/?action=dec` },
            },
          },
        },
        "inc-btn": {
          type: "button",
          props: {
            label: "+ Increase",
            variant: "primary",
            icon: "plus",
          },
          on: {
            press: {
              action: "submit",
              params: { target: `${BASE_URL}/?action=inc` },
            },
          },
        },
      },
    },
  };
}

app.use("/*", cors({ origin: "*" }));

app.get("/", (c) => {
  const accept = c.req.header("accept") ?? "";
  if (accept.includes(MEDIA_TYPE)) {
    return c.json(counterSnap(), 200, {
      "Content-Type": MEDIA_TYPE,
      Vary: "Accept",
    });
  }
  return c.text("Counter Snap - load this URL in a Farcaster client");
});

app.post("/", async (c) => {
  const url = new URL(c.req.url);
  const action = url.searchParams.get("action");
  if (action === "inc") {
    count++;
  } else if (action === "dec") {
    count--;
  }
  return c.json(counterSnap(), 200, {
    "Content-Type": MEDIA_TYPE,
  });
});

export default handle(app);
