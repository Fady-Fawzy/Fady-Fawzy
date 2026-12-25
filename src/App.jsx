import { PortfolioProvider } from './PortfolioContext';
import Navigation from './components/Navigation';
import Hero from './components/Hero';
import { EvidenceDesk } from './components/Shared';
import Projects from './components/Projects';
import { About, Education, Experience, Skills, Credentials, Footer } from './components/Profile';
import Contact from './components/Contact';
import Dialogs from './components/Dialogs';
import Intro from './components/Intro';
import SignalRail from './components/SignalRail';
export default function App({ content, base }) {
  return <PortfolioProvider content={content} base={base}><Intro/><a className="skip-link" href="#main">Skip to content</a><Navigation/><main id="main"><Hero/><EvidenceDesk/><Projects/><About/><Education/><Experience/><Skills/><Credentials/><Contact/></main><Footer/><SignalRail/><Dialogs/></PortfolioProvider>;
}
