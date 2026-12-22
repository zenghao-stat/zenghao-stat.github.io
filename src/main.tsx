import { hydrateRoot } from 'react-dom/client';
import './styles.css';
import App from './App';
import { pagePaths } from './site';

const root = document.getElementById('root');
if (!root) throw new Error('Root element #root not found');

const pathname = window.location.pathname.replace(/index\.html$/, '').replace(/\/?$/, '/');
const path = pagePaths.find(item => item === pathname) ?? '/';
hydrateRoot(root, <App path={path} builtOn={root.dataset.builtOn!} />);
