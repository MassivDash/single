import './styles.css';
import { createApp } from 'vue';
import App from './App.vue';
import { $ } from './lib/dom.ts';

createApp(App).mount($('#app'));
