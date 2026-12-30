import { BunHttpServer, BunRuntime } from "@effect/platform-bun";
import * as Layer from "effect/Layer";
import * as HttpRouter from "effect/http/HttpRouter";
import * as HttpServerResponse from "effect/http/HttpServerResponse";
import * as HttpStaticServer from "effect/http/HttpStaticServer";

const port = Number(process.env.PORT ?? 3000);
const distDir = process.env.YAZ_DIST_DIR ?? "dist";

export const healthResponse = HttpServerResponse.jsonUnsafe({ status: "ok" });

export const routes = Layer.mergeAll(
  HttpRouter.add("GET", "/health", healthResponse),
  HttpStaticServer.layer({ root: distDir, spa: true }),
);

export const createHandler = () =>
  HttpRouter.toWebHandler(routes.pipe(Layer.provide(BunHttpServer.layerHttpServices)));

if (import.meta.main) {
  const server = HttpRouter.serve(routes).pipe(
    Layer.provide(BunHttpServer.layer({ hostname: "0.0.0.0", port })),
  );
  Layer.launch(server).pipe(BunRuntime.runMain);
}
