import { definePlugin } from '@wls-dev/sdk';

export default definePlugin({
  setup(ctx) {
    ctx.routes.register({
      name: 'home',
      path: 'home',
      component: () => import('./PluginPage.vue'),
    });
    ctx.menus.register({
      id: 'home',
      title: 'WlsPluginTemplate',
      to: '/plugins/wls-example/home',
    });
  },
});

if (import.meta.hot) import.meta.hot.accept(() => location.reload());
