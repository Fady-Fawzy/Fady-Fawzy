import { renderToString } from 'react-dom/server';
import App from './App';
export const render = (content, base) => renderToString(<App content={content} base={base}/>);
