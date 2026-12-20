import { describe, expect, it } from 'vitest';
import { defineComponent, h } from 'vue';
import { cleanup, click, render } from './render.ts';

const Greeting = defineComponent({
  props: { name: { type: String, required: true } },
  setup: (props) => () => h('p', `Hello ${props.name}`),
});

describe('render', () => {
  it('mounts a component with props into the document', () => {
    const { container } = render(Greeting, { name: 'Ada' });
    expect(container.textContent).toBe('Hello Ada');
    expect(document.body.contains(container)).toBe(true);
  });

  it('re-renders when props change', async () => {
    const { container, rerender } = render(Greeting, { name: 'Ada' });
    await rerender({ name: 'Grace' });
    expect(container.textContent).toBe('Hello Grace');
  });

  it('cleanup unmounts and removes everything rendered', () => {
    const { container } = render(Greeting, { name: 'Ada' });
    cleanup();
    expect(document.body.contains(container)).toBe(false);
  });
});

describe('click', () => {
  it('clicks and waits for Vue to update the DOM', async () => {
    const Toggle = defineComponent({
      data: () => ({ on: false }),
      render() {
        return h('button', { onClick: () => (this.on = true) }, this.on ? 'on' : 'off');
      },
    });
    const { container } = render(Toggle);
    const button = container.querySelector('button');
    if (!button) throw new Error('no button');
    await click(button);
    expect(button.textContent).toBe('on');
  });
});
