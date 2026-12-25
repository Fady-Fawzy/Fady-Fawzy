import { useEffect, useRef, useState } from 'react';
import { usePortfolio } from '../PortfolioContext';
import { sendContact, subscribe } from '../services/portfolio';
import { ExternalLink } from './Shared';
const contactAction='https://formspree.io/f/xaqzoldn';
const newsletterAction='https://script.google.com/macros/s/AKfycbyHU0_LGDwVDpdkUOVRTt_GPvmiWHOLdn83sLBx7Is2_wI5iJopZCNmiEyMte1QlFTg/exec';
export default function Contact() {
  const { C, asset, enhanced } = usePortfolio();
  const [contact,setContact] = useState({}), [newsletter,setNewsletter] = useState({}), [toast,setToast] = useState('');
  const contactBusy=useRef(false),newsletterBusy=useRef(false),timer=useRef();
  useEffect(()=>()=>clearTimeout(timer.current),[]);
  async function message(event) {
    event.preventDefault();if(contactBusy.current)return;contactBusy.current=true;
    const form=event.currentTarget;setContact({pending:true,message:'Sending your message…'});
    try {await sendContact(form);form.reset();setContact({message:'Message sent. Thanks for the note.'});}
    catch {setContact({message:'Message wasn’t sent. Your text is still here. Try again or use the email link.',error:true});}
    finally{contactBusy.current=false;}
  }
  async function signup(event) {
    event.preventDefault();if(newsletterBusy.current)return;newsletterBusy.current=true;
    const form=event.currentTarget,email=form.elements.email.value.trim();setNewsletter({pending:true,message:'Sending subscription request…'});
    try {const result=await subscribe(form,email);setNewsletter(result);if(result.confirmed)form.reset();}
    catch {setNewsletter({message:'Subscription wasn’t saved. Please try again when connected.',error:true});}
    finally{newsletterBusy.current=false;}
  }
  async function copy() {
    try{await navigator.clipboard.writeText(C.profile.email);setToast('Email copied');}
    catch{setToast('Select the email address to copy it.');}
    clearTimeout(timer.current);timer.current=setTimeout(()=>setToast(''),3000);
  }
  return <><section id="contact" className="contact-section" aria-labelledby="contactHeading"><div className="container contact-layout"><div className="contact-copy"><p className="eyebrow">Contact / next conversation</p><h2 id="contactHeading">Let’s figure<br/>it out<span className="contact-period">.</span></h2><p>For an internship, a project, or a technical conversation, send me a note. Tell me what you’re working on.</p><div className="email-line"><a href={'mailto:'+C.profile.email}>{C.profile.email}</a><button id="copyEmail" className="icon-button" aria-label="Copy email address" type="button" hidden={!enhanced} onClick={copy}>⧉</button></div><a className="phone-link" href={'tel:'+C.profile.phone}>+20 120 478 8242</a><div className="contact-socials"><ExternalLink href={C.profile.github}>GitHub ↗</ExternalLink><ExternalLink href={C.profile.linkedin}>LinkedIn ↗</ExternalLink><a href={asset('Fady_Fawzy_CV_2026.pdf')} download>CV ↓</a></div></div><form id="contactForm" className="contact-form" action={contactAction} method="POST" onSubmit={message}><p className="form-caption utility">A note to Fady</p><label hidden>Leave this field empty<input type="text" name="_gotcha" tabIndex={-1} autoComplete="off"/></label><div className="form-group"><label htmlFor="name">Your name</label><input id="name" name="name" autoComplete="name" required maxLength="120" placeholder="Your name"/></div><div className="form-group"><label htmlFor="email">Email address</label><input type="email" id="email" name="email" autoComplete="email" required maxLength="254" placeholder="you@example.com"/></div><div className="form-group"><label htmlFor="message">What’s on your mind?</label><textarea id="message" name="message" required maxLength="5000" rows="4" placeholder="A little context goes a long way."/></div><button className="button button-primary" type="submit" disabled={contact.pending}>{contact.pending?'Sending…':<>Send message <span aria-hidden="true">↗</span></>}</button><p id="contactStatus" className={'form-status'+(contact.error?' error':'')} role="status" aria-live="polite">{contact.message}</p></form></div></section>
    <section id="newsletter" className="newsletter-section container" aria-labelledby="newsletterHeading"><div><p className="eyebrow">Occasional notes</p><h2 id="newsletterHeading">Follow the next build.</h2><p>Leave your email for project updates.</p></div><form id="newsletterForm" className="newsletter-form" action={newsletterAction} method="POST" onSubmit={signup}><label htmlFor="newsletterEmail">Email for project updates</label><div className="newsletter-input"><input type="email" id="newsletterEmail" name="email" autoComplete="email" required placeholder="you@example.com"/><button className="button button-secondary" type="submit" disabled={newsletter.pending}>Subscribe ↗</button></div><p id="newsletterStatus" className={'form-status'+(newsletter.error?' error':'')} role="status" aria-live="polite">{newsletter.message}</p></form></section><div id="copyToast" className={'copy-toast'+(toast?' visible':'')} role="status" aria-live="polite">{toast}</div></>;
}
