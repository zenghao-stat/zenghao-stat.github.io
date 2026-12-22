import { hydrateRoot } from 'react-dom/client';
import './styles.css';
import App from './App';

const root = document.getElementById('root');
if (!root) throw new Error('Root element #root not found');

hydrateRoot(root, <App builtOn={root.dataset.builtOn!} />);
