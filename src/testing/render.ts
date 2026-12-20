/**
 * Minimal Vue test renderer: mounts a component into the document and lets tests change its props.
 * Queries come from @testing-library/dom (screen.getByRole, …), as in the other templates.
 * (Vue Testing Library is not used: a transitive dependency requires Node ≥ 24.15.)
 */
import { type Component, createApp, h, nextTick, reactive } from 'vue';

type Props = Record<string, unknown>;

const mounted = new Set<() => void>();

export function render(component: Component, props: Props = {}) {
  const state = reactive({ ...props });
  const container = document.createElement('div');
  document.body.append(container);
  const app = createApp({ render: () => h(component, state) });
  app.mount(container);

  const unmount = () => {
    app.unmount();
    container.remove();
    mounted.delete(unmount);
  };
  mounted.add(unmount);

  const rerender = async (next: Props) => {
    Object.assign(state, next);
    await nextTick();
  };
  return { container, rerender };
}

/** Unmount everything rendered so far (run after each test). */
export function cleanup(): void {
  for (const unmount of [...mounted]) unmount();
}

/** Click, then wait for Vue to apply the resulting DOM update. */
export async function click(element: HTMLElement): Promise<void> {
  element.click();
  await nextTick();
}
