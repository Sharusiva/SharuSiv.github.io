import { Suspense, useRef, useState } from 'react';
import emailjs from '@emailjs/browser';
import { Canvas } from '@react-three/fiber';

import Loader from '../components/Loader';
import Envelope from '../models/Envelope';
import useAlert from '../hooks/useAlert';
import Alert from '../components/Alert';
import BackToTour from '../components/BackToTour';

const Contact = () => {
  const formRef = useRef(null);
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [envelopeState, setEnvelopeState] = useState('idle');

  const { alert, showAlert, hideAlert } = useAlert();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsLoading(true);
    setEnvelopeState('sending');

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
            to_email: 'sharujan.sivanandam@ontariotechu.net',
            message: form.message,
          },
          import.meta.env.VITE_APP_EMAILJS_PUBLIC_KEY
        )
      )
      .then(() => {
        setIsLoading(false);
        showAlert({ text: 'Message sent. Thanks, I will be in touch soon.', type: 'success' });
        setForm({ name: '', email: '', message: '' });
        setTimeout(() => {
          hideAlert();
          setEnvelopeState('idle');
        }, 3000);
      })
      .catch((error) => {
        setIsLoading(false);
        setEnvelopeState('idle');
        console.log(error);
        showAlert({ text: 'Your message could not be sent. Please try again.', type: 'danger' });
        setTimeout(hideAlert, 4000);
      });
  };

  const handleFocus = () => setEnvelopeState((s) => (s === 'sending' ? s : 'typing'));
  const handleBlur = () => setEnvelopeState((s) => (s === 'sending' ? s : 'idle'));

  const fill = Math.min(1, (form.name.length > 0 ? 0.15 : 0) + form.message.length / 160);

  return (
    <section className="relative max-container flex flex-col gap-10 lg:flex-row lg:items-center">
      {alert.show && <Alert {...alert} />}

      <div className="flex-1 min-w-[50%]">
        <BackToTour />
        <p className="eyebrow">05 · Contact</p>
        <h1 className="head-text">Get in touch</h1>
        <p className="mt-4 max-w-md text-ink-400">
          Questions, opportunities or collaboration ideas. Send a note and I will reply as soon as I can.
        </p>

        <form ref={formRef} className="mt-10 flex flex-col gap-6" onSubmit={handleSubmit}>
          <label className="text-sm font-medium text-ink-200">
            Name
            <input
              type="text"
              name="name"
              className="input"
              placeholder="Your name"
              required
              value={form.name}
              onChange={handleChange}
              onFocus={handleFocus}
              onBlur={handleBlur}
            />
          </label>
          <label className="text-sm font-medium text-ink-200">
            Email
            <input
              type="email"
              name="email"
              className="input"
              placeholder="you@company.com"
              required
              value={form.email}
              onChange={handleChange}
              onFocus={handleFocus}
              onBlur={handleBlur}
            />
          </label>
          <label className="text-sm font-medium text-ink-200">
            Message
            <textarea
              name="message"
              rows={5}
              className="textarea"
              placeholder="How can I help?"
              required
              value={form.message}
              onChange={handleChange}
              onFocus={handleFocus}
              onBlur={handleBlur}
            />
          </label>

          <button type="submit" className="btn-primary self-start" disabled={isLoading}>
            {isLoading ? 'Sending…' : 'Send message'}
          </button>
        </form>
      </div>

      <div className="w-full lg:w-1/2 h-[320px] md:h-[460px] lg:h-[560px]">
        <Canvas shadows camera={{ position: [0, 0.3, 5.2], fov: 45, near: 0.1, far: 100 }}>
          <ambientLight intensity={0.6} />
          <directionalLight position={[3, 4, 5]} intensity={2.4} castShadow />
          <directionalLight position={[-4, 2, -2]} intensity={0.8} color="#ffb072" />
          <pointLight position={[0, -2, 2]} intensity={4} color="#ff7a2f" distance={6} />
          <Suspense fallback={<Loader />}>
            <Envelope state={envelopeState} fill={fill} position={[0, -0.2, 0]} />
          </Suspense>
        </Canvas>
      </div>
    </section>
  );
};

export default Contact;
