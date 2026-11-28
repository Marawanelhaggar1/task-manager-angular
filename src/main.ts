import { bootstrapApplication } from "@angular/platform-browser";
import { provideRouter } from "@angular/router";
import { provideHttpClient, withInterceptors } from "@angular/common/http";
import { provideAnimations } from "@angular/platform-browser/animations";
import { AppComponent } from "./app/app.component";
import { routes } from "./app/app.routes";
import { cacheInterceptor } from "./app/core/interceptors/cache.interceptor";

bootstrapApplication(AppComponent, {
  providers: [
    provideRouter(routes),
    provideHttpClient(withInterceptors([cacheInterceptor])),
    provideAnimations(),
  ],
}).catch((error: unknown) => {
  // Keep bootstrap failures visible when Angular cannot start.
  // eslint-disable-next-line no-console
  console.error(error);
});
