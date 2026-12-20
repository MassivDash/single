import './styles.css';
import { mount } from 'svelte';
import App from './App.svelte';
import { $ } from './lib/dom.ts';

mount(App, { target: $('#app') });
