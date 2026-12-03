# Advent of AI Slop — Day 3: Snow globe

A snow globe of Spellen, built for [Advent of AI Slop](https://advent-of-slop.quesma.com).

The town sits inside a glass globe on a wooden base: the church with its tall spire, a few houses,
a wind turbine whose blades keep turning, and a pine tree. Snow flurries drift down in three
depth layers, so the flakes pass in front of and behind the buildings.

Click the globe (or the "Shake it!" button) and the whole scene gets a shake: the snow swirls up
into a storm and slowly settles back down, like a real snow globe.

## Building it

It is Vite and TypeScript with pnpm, and a workflow that publishes every push to `main`.

```sh
pnpm install
pnpm dev      # http://localhost:5173/
pnpm build    # typecheck and build to dist/
```
