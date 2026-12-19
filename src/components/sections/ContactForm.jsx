import { useState } from 'react';
import emailjs from '@emailjs/browser';

import { profile } from '../../constants/profile';

const ContactForm = () => {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [status, setStatus] = useState('idle'); // idle | sending | sent | error

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = (e) => {
    e.preventDefault();
    setStatus('sending');
    // EmailJS throws synchronously when a key is missing; run it inside a
    // promise so that case reaches .catch instead of leaving the form stuck.
    Promise.resolve()
      .then(() =>
        emailjs.send(
          import.meta.env.VITE_APP_EMAILJS_SERVICE_ID,
          import.meta.env.VITE_APP_EMAILJS_TEMPLATE_ID,
          {
            from_name: form.name,
            to_name: 'Sharujan',
            from_email: form.email,
            to_email: profile.email,
            message: form.message,
          },
          import.meta.env.VITE_APP_EMAILJS_PUBLIC_KEY
        )
      )
      .then(() => {
        setStatus('sent');
        setForm({ name: '', email: '', message: '' });
      })
      .catch((error) => {
        console.error(error);
        setStatus('error');
      });
  };

  return (
    <form className="mt-3 space-y-4" onSubmit={onSubmit}>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="block text-[13px] text-charcoal-700">
          Name
          <input className="field" name="name" required value={form.name} onChange={onChange} autoComplete="name" />
        </label>
        <label className="block text-[13px] text-charcoal-700">
          Email
          <input className="field" type="email" name="email" required value={form.email} onChange={onChange} autoComplete="email" />
        </label>
      </div>
      <label className="block text-[13px] text-charcoal-700">
        Message
        <textarea className="field resize-y" name="message" rows={4} required value={form.message} onChange={onChange} />
      </label>
      <div className="flex items-center gap-4">
        <button type="submit" className="btn-solid" disabled={status === 'sending'}>
          {status === 'sending' ? 'Sending…' : 'Send message'}
        </button>
        <p className="text-[13px]" role="status" aria-live="polite">
          {status === 'sent' && <span className="text-forest">Sent. Thanks, I&apos;ll reply soon.</span>}
          {status === 'error' && (
            <span className="text-terracotta-deep">
              Couldn&apos;t send. Email me at <a className="link" href={`mailto:${profile.email}`}>{profile.email}</a>.
            </span>
          )}
        </p>
      </div>
    </form>
  );
};

export default ContactForm;
